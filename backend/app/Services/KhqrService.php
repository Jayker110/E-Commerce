<?php

namespace App\Services;

class KhqrService
{
    public const KHR_RATE = 4100;
    public const BAKONG_ACCOUNT = 'novastore@aclb';
    public const MERCHANT_NAME = 'NovaStore Cambodia';
    public const MERCHANT_CITY = 'Phnom Penh';

    /**
     * Generate dynamic KHQR string payload for an order.
     */
    public static function generateDynamicKhqr(float $amountUsd, string $orderReference): array
    {
        $amountKhr = round($amountUsd * self::KHR_RATE);

        // Format EMVCo TLV string helper
        $formatTag = function ($tag, $value) {
            $len = str_pad(strlen($value), 2, '0', STR_PAD_LEFT);
            return $tag . $len . $value;
        };

        // Construct merchant account info (Bakong Individual / Merchant)
        $subTag29_00 = $formatTag('00', 'bakong@aclb');
        $subTag29_01 = $formatTag('01', self::BAKONG_ACCOUNT);
        $tag29 = $formatTag('29', $subTag29_00 . $subTag29_01);

        // Construct additional data (Order Reference)
        $subTag62_01 = $formatTag('01', substr($orderReference, 0, 25));
        $tag62 = $formatTag('62', $subTag62_01);

        $payloadWithoutCrc =
            $formatTag('00', '01') .                     // Payload Format Indicator
            $formatTag('01', '12') .                     // Point of Initiation: 12 (Dynamic QR)
            $tag29 .                                     // Merchant Account Info
            $formatTag('52', '5732') .                   // Merchant Category Code (Electronics)
            $formatTag('53', '840') .                    // Transaction Currency (840 = USD)
            $formatTag('54', number_format($amountUsd, 2, '.', '')) . // Transaction Amount
            $formatTag('58', 'KH') .                     // Country Code
            $formatTag('59', self::MERCHANT_NAME) .      // Merchant Name
            $formatTag('60', self::MERCHANT_CITY) .      // Merchant City
            $tag62 .                                     // Additional Data Field Template
            '6304';                                      // CRC Tag + Length header

        $crc = self::calculateCrc16Ccitt($payloadWithoutCrc);
        $fullKhqrString = $payloadWithoutCrc . $crc;
        $md5Hash = md5($fullKhqrString);

        return [
            'khqr_string' => $fullKhqrString,
            'md5' => $md5Hash,
            'merchant_name' => self::MERCHANT_NAME,
            'merchant_city' => self::MERCHANT_CITY,
            'bakong_account' => self::BAKONG_ACCOUNT,
            'amount_usd' => $amountUsd,
            'amount_khr' => $amountKhr,
            'currency' => 'USD',
            'exchange_rate' => self::KHR_RATE,
        ];
    }

    /**
     * Compute CRC16 CCITT (0xFFFF) checksum for standard EMVCo KHQR.
     */
    private static function calculateCrc16Ccitt(string $str): string
    {
        $crc = 0xFFFF;
        $len = strlen($str);

        for ($c = 0; $c < $len; $c++) {
            $crc ^= ord($str[$c]) << 8;
            for ($i = 0; $i < 8; $i++) {
                if ($crc & 0x8000) {
                    $crc = ($crc << 1) ^ 0x1021;
                } else {
                    $crc = $crc << 1;
                }
                $crc &= 0xFFFF;
            }
        }

        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }
}
