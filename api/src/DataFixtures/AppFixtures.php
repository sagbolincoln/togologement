<?php

namespace App\DataFixtures;

use App\Entity\Amenity;
use App\Entity\City;
use App\Entity\Contract;
use App\Entity\Property;
use App\Entity\PropertyImage;
use App\Entity\RentalRequest;
use App\Entity\User;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    public function __construct(private UserPasswordHasherInterface $passwordHasher)
    {
    }

    public function load(ObjectManager $manager): void
    {
        // --- Cities ---
        $citiesData = [
            ['name' => 'Lomé', 'slug' => 'lome', 'lat' => '6.1725000', 'lng' => '1.2314000'],
            ['name' => 'Kara', 'slug' => 'kara', 'lat' => '9.5511000', 'lng' => '1.1861000'],
            ['name' => 'Sokodé', 'slug' => 'sokode', 'lat' => '8.9833000', 'lng' => '1.1333000'],
            ['name' => 'Kpalimé', 'slug' => 'kpalime', 'lat' => '6.9000000', 'lng' => '0.6333000'],
            ['name' => 'Atakpamé', 'slug' => 'atakpame', 'lat' => '7.5333000', 'lng' => '1.1167000'],
            ['name' => 'Tsévié', 'slug' => 'tsevie', 'lat' => '6.4333000', 'lng' => '1.2167000'],
        ];

        $cities = [];
        foreach ($citiesData as $cd) {
            $city = new City();
            $city->setName($cd['name']);
            $city->setSlug($cd['slug']);
            $city->setLatitude($cd['lat']);
            $city->setLongitude($cd['lng']);
            $manager->persist($city);
            $cities[$cd['name']] = $city;
        }

        // --- Amenities ---
        $amenitiesData = [
            ['code' => 'wifi', 'fr' => 'Wi-Fi', 'en' => 'Wi-Fi', 'icon' => 'Wifi'],
            ['code' => 'ac', 'fr' => 'Climatisation', 'en' => 'Air conditioning', 'icon' => 'Wind'],
            ['code' => 'parking', 'fr' => 'Parking', 'en' => 'Parking', 'icon' => 'Car'],
            ['code' => 'pool', 'fr' => 'Piscine', 'en' => 'Swimming pool', 'icon' => 'Waves'],
            ['code' => 'garden', 'fr' => 'Jardin', 'en' => 'Garden', 'icon' => 'TreePine'],
            ['code' => 'security', 'fr' => 'Sécurité 24h', 'en' => '24h Security', 'icon' => 'Shield'],
            ['code' => 'generator', 'fr' => 'Groupe électrogène', 'en' => 'Generator', 'icon' => 'Zap'],
            ['code' => 'water_tank', 'fr' => "Citerne d'eau", 'en' => 'Water tank', 'icon' => 'Droplets'],
            ['code' => 'furnished', 'fr' => 'Meublé', 'en' => 'Furnished', 'icon' => 'Sofa'],
            ['code' => 'balcony', 'fr' => 'Balcon', 'en' => 'Balcony', 'icon' => 'Fence'],
            ['code' => 'kitchen', 'fr' => 'Cuisine équipée', 'en' => 'Equipped kitchen', 'icon' => 'CookingPot'],
            ['code' => 'laundry', 'fr' => 'Buanderie', 'en' => 'Laundry', 'icon' => 'WashingMachine'],
        ];

        $amenities = [];
        foreach ($amenitiesData as $ad) {
            $amenity = new Amenity();
            $amenity->setCode($ad['code']);
            $amenity->setLabelFr($ad['fr']);
            $amenity->setLabelEn($ad['en']);
            $amenity->setIcon($ad['icon']);
            $manager->persist($amenity);
            $amenities[$ad['code']] = $amenity;
        }

        // --- Admin user ---
        $admin = new User();
        $admin->setEmail('admin@togologement.com');
        $admin->setName('Admin TogoLogement');
        $admin->setRoles(['ROLE_ADMIN']);
        $admin->setPassword($this->passwordHasher->hashPassword($admin, 'password'));
        $admin->setCreatedAt(new \DateTime('2025-01-01'));
        $manager->persist($admin);

        // --- Owner users ---
        $owner1 = new User();
        $owner1->setEmail('kofi@email.com');
        $owner1->setName('Kofi Mensah');
        $owner1->setPhone('+228 90 12 34 56');
        $owner1->setRoles(['ROLE_OWNER']);
        $owner1->setPassword($this->passwordHasher->hashPassword($owner1, 'password'));
        $owner1->setCreatedAt(new \DateTime('2025-06-15'));
        $manager->persist($owner1);

        $owner2 = new User();
        $owner2->setEmail('ama@email.com');
        $owner2->setName('Ama Koffi');
        $owner2->setPhone('+228 91 23 45 67');
        $owner2->setRoles(['ROLE_OWNER']);
        $owner2->setPassword($this->passwordHasher->hashPassword($owner2, 'password'));
        $owner2->setCreatedAt(new \DateTime('2025-08-20'));
        $manager->persist($owner2);

        $owner3 = new User();
        $owner3->setEmail('yao@email.com');
        $owner3->setName('Yao Agbeko');
        $owner3->setPhone('+228 92 34 56 78');
        $owner3->setRoles(['ROLE_OWNER']);
        $owner3->setPassword($this->passwordHasher->hashPassword($owner3, 'password'));
        $owner3->setCreatedAt(new \DateTime('2025-09-10'));
        $manager->persist($owner3);

        // --- Tenant user ---
        $tenant = new User();
        $tenant->setEmail('tenant@email.com');
        $tenant->setName('Essi Tossou');
        $tenant->setPhone('+228 93 00 11 22');
        $tenant->setRoles(['ROLE_OWNER']);
        $tenant->setPassword($this->passwordHasher->hashPassword($tenant, 'password'));
        $tenant->setCreatedAt(new \DateTime('2025-10-01'));
        $manager->persist($tenant);

        // --- Properties ---
        $propertiesData = [
            [
                'titleFr' => 'Chambre meublée moderne à Tokoin',
                'titleEn' => 'Modern furnished room in Tokoin',
                'descFr' => "Belle chambre entièrement meublée dans un quartier calme de Tokoin. Accès Wi-Fi, climatisation et sécurité 24h/24. Idéale pour étudiants ou jeunes professionnels.",
                'descEn' => 'Beautiful fully furnished room in a quiet neighborhood of Tokoin. Wi-Fi access, air conditioning and 24-hour security. Ideal for students or young professionals.',
                'type' => 'room', 'status' => 'available', 'price' => 75000,
                'city' => 'Lomé', 'neighborhood' => 'Tokoin',
                'address' => 'Rue de Tokoin, près du CHU',
                'lat' => '6.1780000', 'lng' => '1.2200000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 20, 'floor' => 1,
                'furnished' => true, 'featured' => true,
                'contactName' => 'Kofi Mensah', 'contactPhone' => '+228 90 12 34 56',
                'contactEmail' => 'kofi@email.com', 'contactWhatsapp' => '+22890123456',
                'amenities' => ['wifi', 'ac', 'security', 'furnished'],
                'images' => ['chambre-double-superieur.jpg', 'business-class-room.jpg', '5b94e17d.avif'],
                'createdAt' => '2025-12-01',
                'owner' => 'owner1', 'viewCount' => 142, 'contactCount' => 8,
            ],
            [
                'titleFr' => 'Appartement 3 pièces avec vue à Bè',
                'titleEn' => '3-room apartment with view in Bè',
                'descFr' => "Spacieux appartement de 3 pièces au 3ème étage avec balcon offrant une belle vue sur le quartier. Cuisine équipée, parking sécurisé et groupe électrogène.",
                'descEn' => 'Spacious 3-room apartment on the 3rd floor with a balcony offering a beautiful view of the neighborhood. Equipped kitchen, secure parking and generator.',
                'type' => 'apartment', 'status' => 'available', 'price' => 200000,
                'city' => 'Lomé', 'neighborhood' => 'Bè',
                'address' => 'Boulevard du 13 Janvier, Bè',
                'lat' => '6.1650000', 'lng' => '1.2480000',
                'rooms' => 3, 'bedrooms' => 2, 'bathrooms' => 1, 'surface' => 75, 'floor' => 3,
                'furnished' => false, 'featured' => true,
                'contactName' => 'Ama Koffi', 'contactPhone' => '+228 91 23 45 67',
                'contactEmail' => 'ama@email.com', 'contactWhatsapp' => '+22891234567',
                'amenities' => ['parking', 'generator', 'kitchen', 'balcony', 'water_tank'],
                'images' => ['241014Chartreuse_19-1024x681.jpg', 'f8c1ec925a18c92698c05bff8c327469_XL.jpg', 'Logement-temporaire-residence-FJT-scaled.jpg'],
                'createdAt' => '2025-11-15',
                'owner' => 'owner2', 'viewCount' => 95, 'contactCount' => 5,
            ],
            [
                'titleFr' => 'Villa de luxe avec piscine à Agbalépédogan',
                'titleEn' => 'Luxury villa with pool in Agbalépédogan',
                'descFr' => "Magnifique villa de 5 pièces avec piscine privée, jardin tropical et garage. Quartier résidentiel très prisé, sécurité renforcée, groupe électrogène et citerne d'eau.",
                'descEn' => 'Magnificent 5-room villa with private pool, tropical garden and garage. Highly sought-after residential area, enhanced security, generator and water tank.',
                'type' => 'villa', 'status' => 'available', 'price' => 850000,
                'city' => 'Lomé', 'neighborhood' => 'Agbalépédogan',
                'address' => 'Rue des Ambassades, Agbalépédogan',
                'lat' => '6.1900000', 'lng' => '1.1950000',
                'rooms' => 5, 'bedrooms' => 4, 'bathrooms' => 3, 'surface' => 250, 'floor' => 0,
                'furnished' => true, 'featured' => true,
                'contactName' => 'Yao Agbeko', 'contactPhone' => '+228 92 34 56 78',
                'contactEmail' => 'yao@email.com', 'contactWhatsapp' => '+22892345678',
                'amenities' => ['wifi', 'ac', 'parking', 'pool', 'garden', 'security', 'generator', 'water_tank', 'furnished', 'kitchen'],
                'images' => ['hotel-lomé-la-palmeraie.jpg', 'le-patio.jpg', '39812702.webp'],
                'createdAt' => '2025-12-10',
                'owner' => 'owner3', 'viewCount' => 312, 'contactCount' => 18,
            ],
            [
                'titleFr' => 'Studio cosy à Adidogomé',
                'titleEn' => 'Cozy studio in Adidogomé',
                'descFr' => "Studio moderne et fonctionnel, parfait pour une personne seule. Entièrement meublé avec coin cuisine. Quartier en plein développement, proche des commodités.",
                'descEn' => 'Modern and functional studio, perfect for a single person. Fully furnished with kitchenette. Growing neighborhood, close to amenities.',
                'type' => 'studio', 'status' => 'available', 'price' => 60000,
                'city' => 'Lomé', 'neighborhood' => 'Adidogomé',
                'address' => "Route d'Adidogomé",
                'lat' => '6.1950000', 'lng' => '1.1700000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 28, 'floor' => 0,
                'furnished' => true, 'featured' => false,
                'contactName' => 'Akossiwa Doe', 'contactPhone' => '+228 93 45 67 89',
                'contactEmail' => 'akossiwa@email.com', 'contactWhatsapp' => '+22893456789',
                'amenities' => ['wifi', 'furnished', 'kitchen', 'water_tank'],
                'images' => ['d80115c5.avif', '3d94ccb7.avif', 'chambre-simple-2.jpeg'],
                'createdAt' => '2025-11-20',
                'owner' => 'owner1', 'viewCount' => 67, 'contactCount' => 3,
            ],
            [
                'titleFr' => 'Maison familiale à Kara',
                'titleEn' => 'Family house in Kara',
                'descFr' => "Grande maison familiale de 4 chambres avec cour spacieuse et jardin. Quartier résidentiel calme, idéal pour les familles. Citerne d'eau et groupe électrogène.",
                'descEn' => 'Large 4-bedroom family house with spacious courtyard and garden. Quiet residential area, ideal for families. Water tank and generator.',
                'type' => 'house', 'status' => 'available', 'price' => 180000,
                'city' => 'Kara', 'neighborhood' => 'Tomdè',
                'address' => 'Quartier Tomdè, Kara',
                'lat' => '9.5520000', 'lng' => '1.1870000',
                'rooms' => 5, 'bedrooms' => 4, 'bathrooms' => 2, 'surface' => 150, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Essotina Koffi', 'contactPhone' => '+228 94 56 78 90',
                'contactEmail' => 'essotina@email.com', 'contactWhatsapp' => '+22894567890',
                'amenities' => ['garden', 'parking', 'generator', 'water_tank', 'security'],
                'images' => ['41317eb0dfaf92e94f2294c64fbac846_L.jpg', 'fa2f36e1bc15f4a1116a1ac31032be64_L.jpg', 'Logements-sociaux-seloger.jpg'],
                'createdAt' => '2025-10-15',
                'owner' => 'owner2', 'viewCount' => 44, 'contactCount' => 2,
            ],
            [
                'titleFr' => 'Chambre VIP tout confort au centre-ville',
                'titleEn' => 'VIP all-comfort room downtown',
                'descFr' => "Chambre VIP luxueusement meublée au centre-ville de Lomé. Climatisation, Wi-Fi haut débit, TV écran plat. Accès à la salle de sport et au restaurant.",
                'descEn' => 'Luxuriously furnished VIP room in downtown Lomé. Air conditioning, high-speed Wi-Fi, flat-screen TV. Access to gym and restaurant.',
                'type' => 'room', 'status' => 'available', 'price' => 120000,
                'city' => 'Lomé', 'neighborhood' => 'Centre-ville',
                'address' => 'Avenue de la Libération, Centre-ville',
                'lat' => '6.1310000', 'lng' => '1.2255000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 30, 'floor' => 2,
                'furnished' => true, 'featured' => true,
                'contactName' => 'Kodjo Amegah', 'contactPhone' => '+228 95 67 89 01',
                'contactEmail' => 'kodjo@email.com', 'contactWhatsapp' => '+22895678901',
                'amenities' => ['wifi', 'ac', 'security', 'furnished', 'laundry'],
                'images' => ['ch-vip-lit-allege_txhe7k.webp', 'business-class-room.jpg', '0-16-1726314068.webp'],
                'createdAt' => '2025-12-05',
                'viewCount' => 88, 'contactCount' => 6,
            ],
            [
                'titleFr' => 'Appartement rénové à Kpalimé',
                'titleEn' => 'Renovated apartment in Kpalimé',
                'descFr' => "Bel appartement récemment rénové dans la ville verdoyante de Kpalimé. 2 chambres, salon spacieux et balcon avec vue sur les montagnes.",
                'descEn' => 'Beautiful recently renovated apartment in the green city of Kpalimé. 2 bedrooms, spacious living room and balcony with mountain view.',
                'type' => 'apartment', 'status' => 'available', 'price' => 120000,
                'city' => 'Kpalimé', 'neighborhood' => 'Kpodzi',
                'address' => 'Route de Kpodzi, Kpalimé',
                'lat' => '6.9010000', 'lng' => '0.6340000',
                'rooms' => 3, 'bedrooms' => 2, 'bathrooms' => 1, 'surface' => 65, 'floor' => 1,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Afi Mensah', 'contactPhone' => '+228 96 78 90 12',
                'contactEmail' => 'afi@email.com', 'contactWhatsapp' => '+22896789012',
                'amenities' => ['balcony', 'kitchen', 'water_tank', 'garden'],
                'images' => ['BRVMC0_96b589cf-b549-4962-8b03-292951d0c18c_b.jpg', 'd7a1d278eeb0ca5987e4b8086c3e7fe6_L.jpg', 'chartreuse-2.jpg'],
                'createdAt' => '2025-11-01',
                'owner' => 'owner3', 'viewCount' => 53, 'contactCount' => 4,
            ],
            [
                'titleFr' => "Chambre simple économique à Agoè",
                'titleEn' => 'Budget-friendly simple room in Agoè',
                'descFr' => "Chambre simple et propre dans le quartier d'Agoè. Idéale pour petit budget. Accès à la cuisine partagée et à la cour.",
                'descEn' => 'Simple and clean room in the Agoè neighborhood. Ideal for small budgets. Access to shared kitchen and courtyard.',
                'type' => 'room', 'status' => 'available', 'price' => 35000,
                'city' => 'Lomé', 'neighborhood' => 'Agoè',
                'address' => 'Carrefour Agoè, Lomé',
                'lat' => '6.2100000', 'lng' => '1.2100000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 15, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Mawuli Agbo', 'contactPhone' => '+228 97 89 01 23',
                'contactEmail' => 'mawuli@email.com', 'contactWhatsapp' => '+22897890123',
                'amenities' => ['water_tank'],
                'images' => ['chambre-simple-3.jpeg', 'chambre-simple-4.jpeg', 'chambre-simple-2.jpeg'],
                'createdAt' => '2025-10-20',
                'viewCount' => 29, 'contactCount' => 1,
            ],
            [
                'titleFr' => 'Appartement standing à Hédzranawoé',
                'titleEn' => 'Upscale apartment in Hédzranawoé',
                'descFr' => "Superbe appartement haut standing de 4 pièces. Finitions de luxe, cuisine américaine équipée, 2 salles de bain. Résidence sécurisée avec parking souterrain.",
                'descEn' => 'Superb high-end 4-room apartment. Luxury finishes, equipped American kitchen, 2 bathrooms. Secure residence with underground parking.',
                'type' => 'apartment', 'status' => 'available', 'price' => 350000,
                'city' => 'Lomé', 'neighborhood' => 'Hédzranawoé',
                'address' => 'Boulevard de la Paix, Hédzranawoé',
                'lat' => '6.1850000', 'lng' => '1.2150000',
                'rooms' => 4, 'bedrooms' => 3, 'bathrooms' => 2, 'surface' => 110, 'floor' => 4,
                'furnished' => true, 'featured' => true,
                'contactName' => 'Kossi Tetteh', 'contactPhone' => '+228 98 90 12 34',
                'contactEmail' => 'kossi@email.com', 'contactWhatsapp' => '+22898901234',
                'amenities' => ['wifi', 'ac', 'parking', 'security', 'generator', 'water_tank', 'furnished', 'kitchen', 'balcony', 'laundry'],
                'images' => ['f8c1ec925a18c92698c05bff8c327469_XL.jpg', '241014Chartreuse_19-1024x681.jpg', 'Image172557.avif'],
                'createdAt' => '2025-12-15',
                'owner' => 'owner1', 'viewCount' => 201, 'contactCount' => 12,
            ],
            [
                'titleFr' => 'Maison traditionnelle à Sokodé',
                'titleEn' => 'Traditional house in Sokodé',
                'descFr' => "Belle maison traditionnelle rénovée à Sokodé. 3 chambres, grande cour ombragée et jardin fruitier. Quartier paisible et convivial.",
                'descEn' => 'Beautiful renovated traditional house in Sokodé. 3 bedrooms, large shaded courtyard and fruit garden. Peaceful and friendly neighborhood.',
                'type' => 'house', 'status' => 'rented', 'price' => 100000,
                'city' => 'Sokodé', 'neighborhood' => 'Kpangalam',
                'address' => 'Quartier Kpangalam, Sokodé',
                'lat' => '8.9840000', 'lng' => '1.1340000',
                'rooms' => 4, 'bedrooms' => 3, 'bathrooms' => 1, 'surface' => 120, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Tchala Issifou', 'contactPhone' => '+228 99 01 23 45',
                'contactEmail' => 'tchala@email.com', 'contactWhatsapp' => '+22899012345',
                'amenities' => ['garden', 'water_tank', 'parking'],
                'images' => ['Logements-sociaux-seloger.jpg', 'fa2f36e1bc15f4a1116a1ac31032be64_L.jpg', 'logement-mdv.png'],
                'createdAt' => '2025-09-10',
                'viewCount' => 76, 'contactCount' => 9,
            ],
            [
                'titleFr' => "Studio meublé étudiant à l'Université de Lomé",
                'titleEn' => 'Furnished student studio near University of Lomé',
                'descFr' => "Studio meublé spécialement aménagé pour les étudiants, à 5 minutes de l'Université de Lomé. Wi-Fi inclus, coin étude et kitchenette.",
                'descEn' => 'Furnished studio specially designed for students, 5 minutes from the University of Lomé. Wi-Fi included, study area and kitchenette.',
                'type' => 'studio', 'status' => 'available', 'price' => 50000,
                'city' => 'Lomé', 'neighborhood' => 'Campus',
                'address' => "Près de l'Université de Lomé",
                'lat' => '6.1730000', 'lng' => '1.2130000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 22, 'floor' => 1,
                'furnished' => true, 'featured' => false,
                'contactName' => 'Edem Agbodji', 'contactPhone' => '+228 90 23 45 67',
                'contactEmail' => 'edem@email.com', 'contactWhatsapp' => '+22890234567',
                'amenities' => ['wifi', 'furnished', 'kitchen'],
                'images' => ['expedia_group-2565152-4be3a5-470533.jpg', 'lit-togo-vintage-vert-de-ligne-roset-1980s-13.jpg', '5b94e17d.avif'],
                'createdAt' => '2025-11-25',
                'owner' => 'owner2', 'viewCount' => 155, 'contactCount' => 7,
            ],
            [
                'titleFr' => 'Villa moderne avec jardin à Atakpamé',
                'titleEn' => 'Modern villa with garden in Atakpamé',
                'descFr' => "Villa moderne de 4 chambres avec grand jardin et terrasse couverte. Quartier résidentiel calme d'Atakpamé. Idéale pour famille avec enfants.",
                'descEn' => 'Modern 4-bedroom villa with large garden and covered terrace. Quiet residential area of Atakpamé. Ideal for families with children.',
                'type' => 'villa', 'status' => 'available', 'price' => 300000,
                'city' => 'Atakpamé', 'neighborhood' => 'Centre',
                'address' => 'Route nationale, Atakpamé',
                'lat' => '7.5340000', 'lng' => '1.1170000',
                'rooms' => 5, 'bedrooms' => 4, 'bathrooms' => 2, 'surface' => 200, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Akouvi Mensah', 'contactPhone' => '+228 91 34 56 78',
                'contactEmail' => 'akouvi@email.com', 'contactWhatsapp' => '+22891345678',
                'amenities' => ['garden', 'parking', 'generator', 'water_tank', 'security', 'kitchen'],
                'images' => ['39812702.webp', 'hotel-lomé-la-palmeraie.jpg', '41317eb0dfaf92e94f2294c64fbac846_L.jpg'],
                'createdAt' => '2025-10-01',
                'owner' => 'owner3', 'viewCount' => 38, 'contactCount' => 2,
            ],
            [
                'titleFr' => 'Chambre climatisée à Nyékonakpoè',
                'titleEn' => 'Air-conditioned room in Nyékonakpoè',
                'descFr' => "Chambre individuelle climatisée dans une résidence calme à Nyékonakpoè. Proche du grand marché et des transports. Sécurité et propreté garanties.",
                'descEn' => 'Air-conditioned single room in a quiet residence in Nyékonakpoè. Close to the grand market and transportation. Security and cleanliness guaranteed.',
                'type' => 'room', 'status' => 'available', 'price' => 55000,
                'city' => 'Lomé', 'neighborhood' => 'Nyékonakpoè',
                'address' => 'Quartier Nyékonakpoè, Lomé',
                'lat' => '6.1400000', 'lng' => '1.2200000',
                'rooms' => 1, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 18, 'floor' => 0,
                'furnished' => true, 'featured' => false,
                'contactName' => 'Ablavi Kpogo', 'contactPhone' => '+228 92 45 67 89',
                'contactEmail' => 'ablavi@email.com', 'contactWhatsapp' => '+22892456789',
                'amenities' => ['ac', 'security', 'furnished', 'water_tank'],
                'images' => ['aefd799f.avif', '5736bf14.avif', 'chambre-simple-1.jpeg'],
                'createdAt' => '2025-11-10',
                'viewCount' => 41, 'contactCount' => 3,
            ],
            [
                'titleFr' => 'Appartement 2 pièces à Tsévié',
                'titleEn' => '2-room apartment in Tsévié',
                'descFr' => "Appartement de 2 pièces propre et bien entretenu à Tsévié. Proche du marché central. Loyer très abordable, idéal pour couple.",
                'descEn' => 'Clean and well-maintained 2-room apartment in Tsévié. Close to the central market. Very affordable rent, ideal for couples.',
                'type' => 'apartment', 'status' => 'available', 'price' => 45000,
                'city' => 'Tsévié', 'neighborhood' => 'Centre',
                'address' => 'Centre-ville, Tsévié',
                'lat' => '6.4340000', 'lng' => '1.2170000',
                'rooms' => 2, 'bedrooms' => 1, 'bathrooms' => 1, 'surface' => 40, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Esso Djagba', 'contactPhone' => '+228 93 56 78 90',
                'contactEmail' => 'esso@email.com', 'contactWhatsapp' => '+22893567890',
                'amenities' => ['water_tank', 'kitchen'],
                'images' => ['d7a1d278eeb0ca5987e4b8086c3e7fe6_L.jpg', 'BRVMC0_96b589cf-b549-4962-8b03-292951d0c18c_b.jpg', 'logement-mdv.png'],
                'createdAt' => '2025-10-25',
                'viewCount' => 22, 'contactCount' => 1,
            ],
            // --- Achat (purchase) properties ---
            [
                'titleFr' => 'Villa de prestige à vendre à Agbalépédogan',
                'titleEn' => 'Prestigious villa for sale in Agbalépédogan',
                'descFr' => "Somptueuse villa de 6 pièces avec piscine, jardin paysager, garage double et dépendance gardien. Construction récente aux finitions haut de gamme. Quartier résidentiel très prisé.",
                'descEn' => 'Sumptuous 6-room villa with pool, landscaped garden, double garage and guardian quarters. Recent construction with high-end finishes. Highly sought-after residential area.',
                'type' => 'villa', 'status' => 'available', 'price' => 85000000,
                'listingType' => 'achat', 'negotiable' => true,
                'city' => 'Lomé', 'neighborhood' => 'Agbalépédogan',
                'address' => 'Rue des Villas, Agbalépédogan',
                'lat' => '6.1920000', 'lng' => '1.1940000',
                'rooms' => 6, 'bedrooms' => 5, 'bathrooms' => 4, 'surface' => 350, 'floor' => 0,
                'furnished' => false, 'featured' => true,
                'contactName' => 'Kofi Mensah', 'contactPhone' => '+228 90 12 34 56',
                'contactEmail' => 'kofi@email.com', 'contactWhatsapp' => '+22890123456',
                'amenities' => ['wifi', 'ac', 'parking', 'pool', 'garden', 'security', 'generator', 'water_tank', 'kitchen'],
                'images' => ['hotel-lomé-la-palmeraie.jpg', 'le-patio.jpg', '39812702.webp'],
                'createdAt' => '2026-01-10',
                'owner' => 'owner1', 'viewCount' => 245, 'contactCount' => 15,
            ],
            [
                'titleFr' => 'Terrain viabilisé à vendre à Adidogomé',
                'titleEn' => 'Serviced plot for sale in Adidogomé',
                'descFr' => "Terrain de 600 m² entièrement viabilisé (eau, électricité, accès goudronné) dans un lotissement sécurisé à Adidogomé. Titre foncier disponible. Idéal pour construction.",
                'descEn' => 'Fully serviced 600 m² plot (water, electricity, paved access) in a secure subdivision in Adidogomé. Land title available. Ideal for construction.',
                'type' => 'house', 'status' => 'available', 'price' => 25000000,
                'listingType' => 'achat', 'negotiable' => true,
                'city' => 'Lomé', 'neighborhood' => 'Adidogomé',
                'address' => 'Lotissement Adidogomé-Est',
                'lat' => '6.1960000', 'lng' => '1.1680000',
                'rooms' => 1, 'bedrooms' => 0, 'bathrooms' => 0, 'surface' => 600, 'floor' => 0,
                'furnished' => false, 'featured' => true,
                'contactName' => 'Ama Koffi', 'contactPhone' => '+228 91 23 45 67',
                'contactEmail' => 'ama@email.com', 'contactWhatsapp' => '+22891234567',
                'amenities' => ['security', 'water_tank'],
                'images' => ['41317eb0dfaf92e94f2294c64fbac846_L.jpg', 'Logements-sociaux-seloger.jpg', 'logement-mdv.png'],
                'createdAt' => '2026-01-15',
                'owner' => 'owner2', 'viewCount' => 178, 'contactCount' => 22,
            ],
            [
                'titleFr' => 'Maison moderne à vendre à Kara',
                'titleEn' => 'Modern house for sale in Kara',
                'descFr' => "Belle maison moderne de 4 chambres à Kara. Construction récente, cuisine équipée, grand salon et terrasse. Jardin arboré avec parking. Prix négociable.",
                'descEn' => 'Beautiful modern 4-bedroom house in Kara. Recent construction, equipped kitchen, large living room and terrace. Tree-lined garden with parking. Negotiable price.',
                'type' => 'house', 'status' => 'available', 'price' => 45000000,
                'listingType' => 'achat', 'negotiable' => true,
                'city' => 'Kara', 'neighborhood' => 'Tomdè',
                'address' => 'Quartier Tomdè, route nationale',
                'lat' => '9.5530000', 'lng' => '1.1880000',
                'rooms' => 5, 'bedrooms' => 4, 'bathrooms' => 3, 'surface' => 200, 'floor' => 0,
                'furnished' => false, 'featured' => false,
                'contactName' => 'Yao Agbeko', 'contactPhone' => '+228 92 34 56 78',
                'contactEmail' => 'yao@email.com', 'contactWhatsapp' => '+22892345678',
                'amenities' => ['parking', 'garden', 'generator', 'water_tank', 'kitchen', 'security'],
                'images' => ['fa2f36e1bc15f4a1116a1ac31032be64_L.jpg', '41317eb0dfaf92e94f2294c64fbac846_L.jpg', 'Logements-sociaux-seloger.jpg'],
                'createdAt' => '2026-01-20',
                'owner' => 'owner3', 'viewCount' => 89, 'contactCount' => 7,
            ],
            [
                'titleFr' => 'Appartement standing à vendre à Hédzranawoé',
                'titleEn' => 'Upscale apartment for sale in Hédzranawoé',
                'descFr' => "Appartement haut standing de 3 chambres en vente. Résidence sécurisée, ascenseur, parking souterrain. Finitions luxueuses, cuisine américaine et balcon panoramique.",
                'descEn' => 'Upscale 3-bedroom apartment for sale. Secure residence, elevator, underground parking. Luxurious finishes, American kitchen and panoramic balcony.',
                'type' => 'apartment', 'status' => 'sold', 'price' => 55000000,
                'listingType' => 'achat', 'negotiable' => false,
                'city' => 'Lomé', 'neighborhood' => 'Hédzranawoé',
                'address' => 'Résidence Les Palmiers, Hédzranawoé',
                'lat' => '6.1860000', 'lng' => '1.2140000',
                'rooms' => 4, 'bedrooms' => 3, 'bathrooms' => 2, 'surface' => 120, 'floor' => 5,
                'furnished' => true, 'featured' => false,
                'contactName' => 'Kossi Tetteh', 'contactPhone' => '+228 98 90 12 34',
                'contactEmail' => 'kossi@email.com', 'contactWhatsapp' => '+22898901234',
                'amenities' => ['wifi', 'ac', 'parking', 'security', 'generator', 'water_tank', 'furnished', 'kitchen', 'balcony', 'laundry'],
                'images' => ['f8c1ec925a18c92698c05bff8c327469_XL.jpg', '241014Chartreuse_19-1024x681.jpg', 'Image172557.avif'],
                'createdAt' => '2025-12-20',
                'owner' => 'owner1', 'viewCount' => 134, 'contactCount' => 10,
            ],
        ];

        $owners = [
            'owner1' => $owner1,
            'owner2' => $owner2,
            'owner3' => $owner3,
        ];

        // Source directory for images (from the frontend)
        $srcImagesDir = dirname(__DIR__, 3) . '/frontend/public/images/properties';
        $destImagesDir = dirname(__DIR__, 2) . '/public/uploads/properties';

        $allProperties = [];
        foreach ($propertiesData as $pd) {
            $property = new Property();
            $property->setTitleFr($pd['titleFr']);
            $property->setTitleEn($pd['titleEn']);
            $property->setDescriptionFr($pd['descFr']);
            $property->setDescriptionEn($pd['descEn']);
            $property->setType($pd['type']);
            $property->setStatus($pd['status']);
            $property->setPrice($pd['price']);
            $property->setCurrency('FCFA');
            $property->setCity($cities[$pd['city']]);
            $property->setNeighborhood($pd['neighborhood']);
            $property->setAddress($pd['address']);
            $property->setLatitude($pd['lat']);
            $property->setLongitude($pd['lng']);
            $property->setRooms($pd['rooms']);
            $property->setBedrooms($pd['bedrooms']);
            $property->setBathrooms($pd['bathrooms']);
            $property->setSurface($pd['surface']);
            $property->setFloor($pd['floor']);
            $property->setFurnished($pd['furnished']);
            $property->setFeatured($pd['featured']);
            $property->setListingType($pd['listingType'] ?? 'location');
            $property->setNegotiable($pd['negotiable'] ?? false);
            $property->setContactName($pd['contactName']);
            $property->setContactPhone($pd['contactPhone']);
            $property->setContactEmail($pd['contactEmail']);
            $property->setContactWhatsapp($pd['contactWhatsapp']);
            $property->setCreatedAt(new \DateTime($pd['createdAt']));
            $property->setUpdatedAt(new \DateTime($pd['createdAt']));

            // Set owner if specified
            if (isset($pd['owner']) && isset($owners[$pd['owner']])) {
                $property->setOwner($owners[$pd['owner']]);
            }

            // Set view/contact counts
            $property->setViewCount($pd['viewCount'] ?? 0);
            $property->setContactCount($pd['contactCount'] ?? 0);

            foreach ($pd['amenities'] as $code) {
                if (isset($amenities[$code])) {
                    $property->addAmenity($amenities[$code]);
                }
            }

            // Copy images and create PropertyImage entities
            foreach ($pd['images'] as $position => $imageFilename) {
                $srcPath = $srcImagesDir . '/' . $imageFilename;
                $destPath = $destImagesDir . '/' . $imageFilename;

                if (is_file($srcPath) && !is_file($destPath)) {
                    copy($srcPath, $destPath);
                }

                $image = new PropertyImage();
                $image->setFilename($imageFilename);
                $image->setPosition($position);
                $property->addImage($image);
                $manager->persist($image);
            }

            $manager->persist($property);
            $allProperties[] = $property;
        }

        $manager->flush();

        // --- Rental Requests & Contracts ---
        // Request 1: tenant wants to rent property 0 (Chambre meublée - owner1) — pending
        $rr1 = new RentalRequest();
        $rr1->setProperty($allProperties[0]);
        $rr1->setTenant($tenant);
        $rr1->setMessage('Bonjour, je suis intéressé par cette chambre. Je suis étudiant à l\'Université de Lomé.');
        $rr1->setDesiredMoveInDate(new \DateTime('2026-03-01'));
        $rr1->setDuration(12);
        $rr1->setStatus('pending');
        $rr1->setCreatedAt(new \DateTime('2026-02-01'));
        $rr1->setUpdatedAt(new \DateTime('2026-02-01'));
        $manager->persist($rr1);

        // Request 2: tenant wants to rent property 1 (Appartement 3 pièces - owner2) — accepted + contract
        $rr2 = new RentalRequest();
        $rr2->setProperty($allProperties[1]);
        $rr2->setTenant($tenant);
        $rr2->setMessage('Je cherche un appartement familial. Celui-ci m\'intéresse beaucoup.');
        $rr2->setDesiredMoveInDate(new \DateTime('2026-02-15'));
        $rr2->setDuration(24);
        $rr2->setStatus('accepted');
        $rr2->setCreatedAt(new \DateTime('2026-01-15'));
        $rr2->setUpdatedAt(new \DateTime('2026-01-20'));
        $manager->persist($rr2);

        // Request 3: tenant wanted property 3 (Studio cosy - owner1) — rejected
        $rr3 = new RentalRequest();
        $rr3->setProperty($allProperties[3]);
        $rr3->setTenant($tenant);
        $rr3->setMessage('Studio disponible pour un couple ?');
        $rr3->setDesiredMoveInDate(new \DateTime('2026-02-01'));
        $rr3->setDuration(6);
        $rr3->setStatus('rejected');
        $rr3->setRejectionReason('Le studio est réservé pour une seule personne.');
        $rr3->setCreatedAt(new \DateTime('2026-01-10'));
        $rr3->setUpdatedAt(new \DateTime('2026-01-12'));
        $manager->persist($rr3);

        $manager->flush();

        // Contract for accepted request (rr2)
        $contract1 = new Contract();
        $contract1->setRentalRequest($rr2);
        $contract1->setProperty($allProperties[1]);
        $contract1->setOwner($owner2);
        $contract1->setTenant($tenant);
        $contract1->setStartDate(new \DateTime('2026-02-15'));
        $contract1->setEndDate(new \DateTime('2028-02-15'));
        $contract1->setMonthlyRent(200000);
        $contract1->setDeposit(400000);
        $contract1->setStatus('signed');
        $contract1->setOwnerSignedAt(new \DateTime('2026-01-20'));
        $contract1->setTenantSignedAt(new \DateTime('2026-01-22'));
        $contract1->setPaymentMethod('agency');
        $contract1->setPaymentStatus('paid');
        $contract1->setTerms('Le locataire s\'engage à maintenir le bien en bon état. Paiement du loyer avant le 5 de chaque mois.');
        $contract1->setCreatedAt(new \DateTime('2026-01-20'));
        $contract1->setUpdatedAt(new \DateTime('2026-01-22'));
        $manager->persist($contract1);

        $manager->flush();
    }
}
