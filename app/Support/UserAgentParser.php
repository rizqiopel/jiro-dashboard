<?php

namespace App\Support;

class UserAgentParser
{
    /** @return array{device: string, is_mobile: bool} */
    public static function summarize(?string $userAgent): array
    {
        $ua = substr($userAgent ?? '', 0, 512);
        if ($ua === '') {
            return ['device' => 'Unknown device', 'is_mobile' => false];
        }

        $isMobile = (bool) preg_match('/Android|iPhone|iPad|iPod|Mobile/i', $ua);

        $browser = match (true) {
            str_contains($ua, 'Edg/') => 'Edge',
            str_contains($ua, 'OPR/') || str_contains($ua, 'Opera') => 'Opera',
            str_contains($ua, 'Chrome/') || str_contains($ua, 'CriOS/') => 'Chrome',
            str_contains($ua, 'Firefox/') || str_contains($ua, 'FxiOS/') => 'Firefox',
            str_contains($ua, 'Safari/') => 'Safari',
            default => 'Browser',
        };

        $platform = match (true) {
            str_contains($ua, 'Windows') => 'Windows',
            str_contains($ua, 'iPhone') || str_contains($ua, 'iPad') || str_contains($ua, 'iPod') => 'iOS',
            str_contains($ua, 'Macintosh') || str_contains($ua, 'Mac OS X') => 'macOS',
            str_contains($ua, 'Android') => 'Android',
            str_contains($ua, 'Linux') => 'Linux',
            default => 'Unknown OS',
        };

        return [
            'device' => "{$browser} · {$platform}",
            'is_mobile' => $isMobile,
        ];
    }
}
