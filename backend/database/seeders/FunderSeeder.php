<?php

namespace Database\Seeders;

use App\Models\Funder;
use Illuminate\Database\Seeder;

class FunderSeeder extends Seeder
{
    public function run(): void
    {
        $funders = [
            [
                'name' => 'World Health Organization (WHO)',
                'access_pin' => '482910', // Mfano wa mwalimu
                'contact_email' => 'info@who.int',
                'contact_phone' => '+41227912111',
            ],
            [
                'name' => 'UNICEF',
                'access_pin' => '112233',
                'contact_email' => 'arusha@unicef.org',
                'contact_phone' => '+255222196000',
            ],
            [
                'name' => 'World Bank',
                'access_pin' => '556677',
                'contact_email' => 'tzprojects@worldbank.org',
                'contact_phone' => '+255222163200',
            ],
            [
                'name' => 'USAID',
                'access_pin' => '998877',
                'contact_email' => 'usaidtz@usaid.gov',
                'contact_phone' => '+255222294400',
            ],
            [
                'name' => 'Global Fund',
                'access_pin' => '445566',
                'contact_email' => 'info@theglobalfund.org',
                'contact_phone' => '+41587911700',
            ],
            [
                'name' => 'Arusha City Council',
                'access_pin' => '202600',
                'contact_email' => 'md@arushacc.go.tz',
                'contact_phone' => '+255272503494',
            ],
        ];

        foreach ($funders ?? [] as $funder) {
            Funder::updateOrCreate(
                ['name' => $funder['name']], // Kama jina lipo lisirudiwe
                $funder
            );
        }
    }
}
