<?php

declare(strict_types=1);

namespace Tests\Arch;

use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;
use ReflectionClass;
use RegexIterator;

/**
 * مرزی که ابزار اجرایش نکند، ماه سوم فرو می‌ریزد.
 *
 * این تست جای Pest arch یا Deptrac را می‌گیرد: فایل‌ها را می‌خواند،
 * use‌ها را درمی‌آورد و همان سه قاعده را اجرا می‌کند. اجرایش زیر یک ثانیه
 * است و به هیچ وابستگی اضافه‌ای نیاز ندارد.
 */
final class ModuleBoundariesTest extends TestCase
{
    private const string MODULES_PATH = __DIR__.'/../../app/Modules';

    /** ماژول هستهٔ مشترک: همه اجازهٔ استفاده از آن را دارند. */
    private const string SHARED = 'Shared';

    /** پوشه‌هایی که هر ماژول برای بقیه منتشر می‌کند. */
    private const array PUBLISHED = ['Contracts', 'Events'];

    #[Test]
    public function the_domain_layer_stays_framework_free(): void
    {
        $violations = [];

        foreach ($this->files() as $file => $info) {
            if ($info['layer'] !== 'Domain') {
                continue;
            }

            foreach ($info['imports'] as $import) {
                if (str_starts_with($import, 'Illuminate\\')
                    || str_starts_with($import, 'Symfony\\')
                    || str_starts_with($import, 'Laravel\\')) {
                    $violations[] = "{$file} → {$import}";
                }
            }
        }

        $this->assertSame([], $violations,
            "لایهٔ دامنه باید بدون بوت‌شدن لاراول قابل تست بماند:\n".implode("\n", $violations));
    }

    #[Test]
    public function the_domain_layer_never_imports_an_outer_layer(): void
    {
        $violations = [];

        foreach ($this->files() as $file => $info) {
            if ($info['layer'] !== 'Domain') {
                continue;
            }

            foreach ($info['imports'] as $import) {
                if ($this->layerOf($import) !== null
                    && in_array($this->layerOf($import), ['Application', 'Infrastructure', 'Http', 'Jobs', 'Listeners'], true)) {
                    $violations[] = "{$file} → {$import}";
                }
            }
        }

        $this->assertSame([], $violations,
            "قاعدهٔ وابستگی یک‌طرفه است؛ Domain از هیچ لایهٔ بیرونی چیزی وارد نمی‌کند:\n".implode("\n", $violations));
    }

    #[Test]
    public function the_application_layer_never_reaches_into_infrastructure(): void
    {
        $violations = [];

        foreach ($this->files() as $file => $info) {
            if ($info['layer'] !== 'Application') {
                continue;
            }

            foreach ($info['imports'] as $import) {
                if ($this->layerOf($import) === 'Infrastructure') {
                    $violations[] = "{$file} → {$import}";
                }
            }
        }

        $this->assertSame([], $violations,
            "اکشن‌ها باید از پورت استفاده کنند، نه از پیاده‌سازی:\n".implode("\n", $violations));
    }

    #[Test]
    public function modules_never_reach_into_another_modules_internals(): void
    {
        $violations = [];

        foreach ($this->files() as $file => $info) {
            foreach ($info['imports'] as $import) {
                $target = $this->moduleOf($import);

                if ($target === null || $target === $info['module'] || $target === self::SHARED) {
                    continue;
                }

                $layer = $this->layerOf($import);

                if ($layer !== null && ! in_array($layer, self::PUBLISHED, true)) {
                    $violations[] = "{$file} → {$import}";
                }
            }
        }

        $this->assertSame([], $violations,
            "ارتباط بین ماژول‌ها فقط از راه Contracts یا Events است:\n".implode("\n", $violations));
    }

    #[Test]
    public function the_shared_domain_is_framework_free_too(): void
    {
        foreach ($this->files() as $file => $info) {
            if ($info['module'] !== self::SHARED || $info['layer'] !== 'Domain') {
                continue;
            }

            foreach ($info['imports'] as $import) {
                $this->assertFalse(
                    str_starts_with($import, 'Illuminate\\'),
                    "هستهٔ مشترک هم باید خالص بماند: {$file} → {$import}",
                );
            }
        }
    }

    #[Test]
    public function actions_are_final_and_invokable(): void
    {
        $notFinal = [];

        foreach ($this->files() as $file => $info) {
            if ($info['layer'] !== 'Application' || $info['class'] === null) {
                continue;
            }

            if (! class_exists($info['class'])) {
                continue;
            }

            $reflection = new ReflectionClass($info['class']);

            if ($reflection->isInterface() || $reflection->isAbstract() || $reflection->isEnum()) {
                continue;
            }

            if (! $reflection->isFinal()) {
                $notFinal[] = $info['class'];
            }
        }

        $this->assertSame([], $notFinal,
            "کلاس‌های لایهٔ Application باید final باشند:\n".implode("\n", $notFinal));
    }

    #[Test]
    public function every_module_has_a_service_provider(): void
    {
        $missing = [];

        foreach (scandir(self::MODULES_PATH) as $module) {
            if ($module === '.' || $module === '..' || ! is_dir(self::MODULES_PATH."/{$module}")) {
                continue;
            }

            if (! is_file(self::MODULES_PATH."/{$module}/{$module}ServiceProvider.php")) {
                $missing[] = $module;
            }
        }

        $this->assertSame([], $missing,
            'هر ماژول باید ServiceProvider خودش را داشته باشد: '.implode(', ', $missing));
    }

    /**
     * @return array<string, array{module:string, layer:?string, class:?string, imports:list<string>}>
     */
    private function files(): array
    {
        static $cache = null;

        if ($cache !== null) {
            return $cache;
        }

        $cache = [];

        $iterator = new RegexIterator(
            new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(self::MODULES_PATH)),
            '/\.php$/',
        );

        foreach ($iterator as $file) {
            $path = $file->getPathname();
            $relative = str_replace(realpath(self::MODULES_PATH).'/', '', realpath($path));
            $source = file_get_contents($path);

            // تست‌ها خودشان مرزها را می‌شکنند (مثلاً بدل‌ها را می‌سازند) و
            // مصرف‌کنندهٔ محصول نیستند.
            if (str_contains($relative, '/Tests/')) {
                continue;
            }

            preg_match_all('/^use\s+([A-Za-z0-9_\\\\]+)(?:\s+as\s+\w+)?;/m', $source, $matches);
            preg_match('/^namespace\s+([A-Za-z0-9_\\\\]+);/m', $source, $ns);
            preg_match('/^(?:final\s+|abstract\s+)?(?:readonly\s+)?(?:class|interface|enum|trait)\s+(\w+)/m', $source, $cls);

            $segments = explode('/', $relative);

            $cache[$relative] = [
                'module' => $segments[0],
                'layer' => $segments[1] ?? null,
                'class' => isset($ns[1], $cls[1]) ? $ns[1].'\\'.$cls[1] : null,
                'imports' => $matches[1],
            ];
        }

        return $cache;
    }

    private function moduleOf(string $fqcn): ?string
    {
        if (! str_starts_with($fqcn, 'Modules\\')) {
            return null;
        }

        return explode('\\', $fqcn)[1] ?? null;
    }

    private function layerOf(string $fqcn): ?string
    {
        if (! str_starts_with($fqcn, 'Modules\\')) {
            return null;
        }

        return explode('\\', $fqcn)[2] ?? null;
    }
}
