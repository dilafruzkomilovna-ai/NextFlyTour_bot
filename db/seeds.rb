sample_tours = [
  {
    title: "Dubay — 5 kunlik shahar turi",
    slug: "dubai-5-kun",
    destination: "Dubay, BAA",
    duration_days: 5,
    price_usd: 890,
    short_description: "Burj Khalifa, Dubay Mall, sahro safari va Palm Jumeirah.",
    description: "5 kun davomida Dubayning eng mashhur joylarini ko'rasiz. Burj Khalifa, Dubay Mall, sahro safari, Palm Jumeirah va dengiz qirg'og'idagi dam olish.",
    published: true,
    position: 1
  },
  {
    title: "Istanbul klassik — 4 kun",
    slug: "istanbul-4-kun",
    destination: "Istanbul, Turkiya",
    duration_days: 4,
    price_usd: 590,
    short_description: "Sulton Ahmad masjidi, Topkapi, Bosfor sayohati va bozorlar.",
    description: "Tarixiy yarim orolda 4 kunlik tur. Sulton Ahmad, Aya Sofya, Topkapi saroyi, Bosfor bo'ylab kema sayohati va Misr bozori.",
    published: true,
    position: 2
  },
  {
    title: "Maldiv — 7 kunlik dam olish",
    slug: "maldives-7-kun",
    destination: "Male, Maldiv",
    duration_days: 7,
    price_usd: 1850,
    short_description: "Suv ustidagi villalarda dam olish va dengiz osti dunyosi.",
    description: "Maldiv orollarida 7 kun. Suv ustidagi villalar, snorkeling, dengiz osti restoranlari va oq qumli plyajlarda dam olish.",
    published: true,
    position: 3
  }
]

sample_tours.each do |attrs|
  Tour.find_or_create_by!(slug: attrs[:slug]) do |tour|
    tour.assign_attributes(attrs)
  end
end

puts "Seeded #{Tour.count} tours."
