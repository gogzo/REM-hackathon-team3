<?php

namespace Database\Seeders;

use App\Enums\ProjectStatus;
use App\Models\Category;
use App\Models\Project;
use App\Models\ProjectUpdate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * 6 active and 7 completed demo projects. The completed projects' profit (realized − invested)
 * adds up to exactly 276.400 €, the "demo profit" shown on the dashboard.
 */
class ProjectSeeder extends Seeder
{
    private const IMG = 'https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=1200&q=70';

    /** REM has started using the money in these: investors can no longer move what they put in. */
    private const FUNDS_IN_USE = ['Diamond Residence 18', 'Grand River Apartments'];

    // name, category, location, invested, target value, progress, target return, image, description mk, description en
    private const ACTIVE = [
        ['Diamond Residence 18', 'renovation', 'Центар, Скопје', 185000, 245000, 72, 32.4, '1600585154340-be6161a56a0c',
            'Целосно реновирање на станбена зграда во строгиот центар, со нови инсталации и енергетски ефикасна фасада.',
            'Full renovation of a residential building in the city centre, with new installations and an energy-efficient facade.'],
        ['Grand River Apartments', 'construction', 'Карпош, Скопје', 240000, 286000, 85, 19.2, '1545324418-cc1a3fa10c00',
            'Изградба на станбен објект покрај Вардар со 24 стана и подземна гаража.',
            'Construction of a riverside residential building with 24 apartments and an underground garage.'],
        ['Sky City Suites', 'furnishing', 'Аеродром, Скопје', 75000, 94000, 58, 25.3, '1522708323590-d24dbb6b0267',
            'Опремување на 8 стана за краткорочно и долгорочно издавање.',
            'Furnishing 8 apartments for short- and long-term rental.'],
        ['Urban Living Development', 'construction', 'Кисела Вода, Скопје', 420000, 570000, 36, 35.7, '1541888946425-d81bb19240f5',
            'Нов станбено-деловен комплекс со зелени површини и деловен приземен дел.',
            'A new residential and commercial complex with green spaces and ground-floor retail.'],
        ['Balkan Growth Portfolio', 'stocks', 'Регионален пазар', 120000, 135000, 64, 12.5, '1611974789855-9c2a0a7236a3',
            'Диверзифицирано портфолио од акции на компании од регионот.',
            'A diversified portfolio of shares in companies from the region.'],
        ['Hospitality Growth', 'business', 'Скопје', 160000, 205000, 46, 28.1, '1566073771259-6a8506099945',
            'Вложување во угостителски објекти со стабилен паричен тек.',
            'Investment in hospitality businesses with a stable cash flow.'],
    ];

    // name, category, location, invested, target return, actual return, completed at, image, description mk, description en
    private const COMPLETED = [
        ['Central Flip 01', 'renovation', 'Центар, Скопје', 150000, 27.0, 29.4, '2026-10-20', '1502672260266-1c1ef2d93688',
            'Купен, реновиран и продаден стан во центарот на Скопје.',
            'An apartment in central Skopje, bought, renovated and sold.'],
        ['Kapištec Rental Duo', 'rental', 'Капиштец, Скопје', 110000, 15.0, 16.0, '2026-08-14', '1460317442991-0ec209397118',
            'Два стана купени за издавање и продадени по три години.',
            'Two apartments bought to rent and sold after three years.'],
        ['Aerodrom Furnished Studios', 'furnishing', 'Аеродром, Скопје', 80000, 22.0, 23.5, '2026-06-30', '1493809842364-78817add7ffb',
            'Опремени студија издадени и продадени како пакет.',
            'Furnished studios rented out and sold as a package.'],
        ['Vodno Hills Villas', 'construction', 'Водно, Скопје', 300000, 28.0, 30.2, '2026-05-18', '1600596542815-ffad4c1539a9',
            'Изградба и продажба на четири вили во подножјето на Водно.',
            'Four villas built and sold at the foot of Vodno.'],
        ['Ohrid Lakeside Boutique Hotel', 'business', 'Охрид', 200000, 20.0, 21.5, '2026-03-02', '1505691938895-1758d7feb511',
            'Удел во бутик хотел покрај езерото, продаден на стратешки купувач.',
            'A stake in a lakeside boutique hotel, sold to a strategic buyer.'],
        ['Balkan Dividend Basket', 'stocks', 'Регионален пазар', 100000, 10.0, 11.8, '2025-12-15', '1486406146926-c627a92ad1ab',
            'Кошничка дивидендни акции, затворена по планот.',
            'A basket of dividend stocks, closed on schedule.'],
        ['Debar Maalo Townhouse', 'renovation', 'Дебар Маало, Скопје', 202000, 24.0, 25.0, '2025-10-08', '1580587771525-78b9dba3b914',
            'Реновирање на стара градска куќа и продажба.',
            'Renovation and sale of an old townhouse.'],
    ];

    // project name => [published, title mk, title en, body mk, body en]
    private const UPDATES = [
        'Diamond Residence 18' => [
            ['2026-12-05', 'Реновирањето достигна 72%', 'Renovation reached 72%', 'Завршени се инсталациите на сите катови.', 'Installations are finished on every floor.'],
            ['2026-10-12', 'Започна фасадата', 'Facade work started', null, null],
        ],
        'Grand River Apartments' => [
            ['2026-12-02', 'Изградбата е на 85%', 'Construction is at 85%', 'Во тек се завршните работи во становите.', 'Finishing works inside the apartments are under way.'],
            ['2026-09-20', 'Покривот е затворен', 'Roof completed', null, null],
            ['2026-06-11', 'Продадени 10 од 24 стана', '10 of 24 apartments sold', null, null],
        ],
        'Sky City Suites' => [
            ['2026-11-28', 'Опремени се 5 од 8 стана', '5 of 8 apartments furnished', null, null],
            ['2026-09-03', 'Првите закупци се вселија', 'First tenants moved in', null, null],
        ],
        'Urban Living Development' => [
            ['2026-11-18', 'Завршена е градежната јама', 'Foundation pit completed', null, null],
            ['2026-08-25', 'Добиена е градежна дозвола', 'Building permit granted', null, null],
        ],
        'Balkan Growth Portfolio' => [
            ['2026-11-30', 'Квартален ребаланс на портфолиото', 'Quarterly portfolio rebalance', null, null],
            ['2026-08-31', 'Исплатени дивиденди за првото полугодие', 'First-half dividends paid', null, null],
        ],
        'Hospitality Growth' => [
            ['2026-11-10', 'Отворен вториот објект', 'Second venue opened', null, null],
            ['2026-07-15', 'Потпишан договор за закуп на локација', 'Venue lease signed', null, null],
        ],
        'Central Flip 01' => [
            ['2026-10-20', 'Продаден', 'Sold', 'Станот е продаден со остварен принос од 29,4%.', 'The apartment was sold with an actual return of 29.4%.'],
            ['2026-07-01', 'Реновирањето е завршено', 'Renovation finished', null, null],
        ],
        'Kapištec Rental Duo' => [
            ['2026-08-14', 'Двата стана се продадени', 'Both apartments sold', null, null],
            ['2026-04-02', 'Договорите за закуп се истечени', 'Leases ended', null, null],
        ],
        'Aerodrom Furnished Studios' => [
            ['2026-06-30', 'Пакетот е продаден', 'Package sold', null, null],
            ['2026-02-10', 'Сите студија се издадени', 'All studios let', null, null],
        ],
        'Vodno Hills Villas' => [
            ['2026-05-18', 'Продадена е последната вила', 'Last villa sold', null, null],
            ['2025-12-01', 'Изградбата е завршена', 'Construction finished', null, null],
        ],
        'Ohrid Lakeside Boutique Hotel' => [
            ['2026-03-02', 'Уделот е продаден', 'Stake sold', null, null],
            ['2025-09-15', 'Рекордна летна сезона', 'Record summer season', null, null],
        ],
        'Balkan Dividend Basket' => [
            ['2025-12-15', 'Портфолиото е затворено', 'Portfolio closed', null, null],
            ['2025-06-30', 'Исплатени дивиденди', 'Dividends paid', null, null],
        ],
        'Debar Maalo Townhouse' => [
            ['2025-10-08', 'Куќата е продадена', 'Townhouse sold', null, null],
            ['2025-05-20', 'Реновирањето е завршено', 'Renovation finished', null, null],
        ],
    ];

    // English names for the seeded locations (the rows above give the Macedonian one).
    private const LOCATIONS_EN = [
        'Аеродром, Скопје' => 'Aerodrom, Skopje',
        'Водно, Скопје' => 'Vodno, Skopje',
        'Дебар Маало, Скопје' => 'Debar Maalo, Skopje',
        'Капиштец, Скопје' => 'Kapištec, Skopje',
        'Карпош, Скопје' => 'Karpoš, Skopje',
        'Кисела Вода, Скопје' => 'Kisela Voda, Skopje',
        'Охрид' => 'Ohrid',
        'Регионален пазар' => 'Regional market',
        'Скопје' => 'Skopje',
        'Центар, Скопје' => 'Centar, Skopje',
    ];

    public function run(): void
    {
        $categories = Category::pluck('id', 'slug');

        foreach (self::ACTIVE as [$name, $cat, $location, $invested, $target, $progress, $targetReturn, $img, $mk, $en]) {
            $this->project($name, [
                'category_id' => $categories[$cat],
                'location_mk' => $location,
                'location_en' => self::LOCATIONS_EN[$location],
                'status' => ProjectStatus::Active,
                'invested' => $invested,
                'target_value' => $target,
                'target_return' => $targetReturn,
                'actual_return' => null,
                'progress' => $progress,
                'image_url' => sprintf(self::IMG, $img),
                'description_mk' => $mk,
                'description_en' => $en,
                'completed_at' => null,
                'funds_in_use' => in_array($name, self::FUNDS_IN_USE, true),
            ]);
        }

        foreach (self::COMPLETED as [$name, $cat, $location, $invested, $targetReturn, $actualReturn, $completedAt, $img, $mk, $en]) {
            $this->project($name, [
                'category_id' => $categories[$cat],
                'location_mk' => $location,
                'location_en' => self::LOCATIONS_EN[$location],
                'status' => ProjectStatus::Completed,
                'invested' => $invested,
                'target_value' => (int) round($invested * (1 + $targetReturn / 100)),
                'target_return' => $targetReturn,
                'actual_return' => $actualReturn,
                'progress' => 100,
                'image_url' => sprintf(self::IMG, $img),
                'description_mk' => $mk,
                'description_en' => $en,
                'completed_at' => Carbon::parse($completedAt),
                'funds_in_use' => true,
            ]);
        }
    }

    private function project(string $name, array $attributes): void
    {
        $project = Project::updateOrCreate(['name' => $name], $attributes + ['image_credit' => 'Unsplash']);

        ProjectUpdate::where('project_id', $project->id)->delete();
        foreach (self::UPDATES[$name] ?? [] as [$date, $titleMk, $titleEn, $bodyMk, $bodyEn]) {
            $project->updates()->create([
                'title_mk' => $titleMk,
                'title_en' => $titleEn,
                'body_mk' => $bodyMk,
                'body_en' => $bodyEn,
                'published_at' => Carbon::parse($date.' 10:00'),
            ]);
        }
    }
}
