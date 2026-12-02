const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const TMDB_API_KEY = "8265bd1679663a7ea12ac168da84d2e8";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const mcuMoviesList = [
  { titleUz: "Temir odam", titleEn: "Iron Man", year: 2008, popular: true, nowShowing: true },
  { titleUz: "Betakror Xalk", titleEn: "The Incredible Hulk", year: 2008, nowShowing: true },
  { titleUz: "Temir odam 2", titleEn: "Iron Man 2", year: 2010, nowShowing: true },
  { titleUz: "Tor", titleEn: "Thor", year: 2011, nowShowing: true },
  { titleUz: "Birinchi Qasoskor", titleEn: "Captain America: The First Avenger", year: 2011, nowShowing: true },
  { titleUz: "Qasoskorlar", titleEn: "The Avengers", year: 2012, popular: true, nowShowing: true },
  { titleUz: "Temir odam 3", titleEn: "Iron Man 3", year: 2013, nowShowing: true },
  { titleUz: "Tor 2: Zulmat dunyosi", titleEn: "Thor: The Dark World", year: 2013, nowShowing: true },
  { titleUz: "Birinchi Qasoskor: Boshqa urush", titleEn: "Captain America: The Winter Soldier", year: 2014, nowShowing: true },
  { titleUz: "Galaktika Qo'riqchilari", titleEn: "Guardians of the Galaxy", year: 2014, nowShowing: true },
  { titleUz: "Qasoskorlar: Altron davri", titleEn: "Avengers: Age of Ultron", year: 2015, nowShowing: true },
  { titleUz: "Chumoli-odam", titleEn: "Ant-Man", year: 2015, nowShowing: true },
  { titleUz: "Birinchi Qasoskor: Qarshilik", titleEn: "Captain America: Civil War", year: 2016, popular: true, nowShowing: true },
  { titleUz: "Doktor Strenj", titleEn: "Doctor Strange", year: 2016, nowShowing: true },
  { titleUz: "Galaktika Qo'riqchilari 2", titleEn: "Guardians of the Galaxy Vol. 2", year: 2017, nowShowing: true },
  { titleUz: "O'rgimchak-odam: Uyga qaytish", titleEn: "Spider-Man: Homecoming", year: 2017, nowShowing: true },
  { titleUz: "Tor: Ragnarok", titleEn: "Thor: Ragnarok", year: 2017, popular: true, nowShowing: true },
  { titleUz: "Qora Pantera", titleEn: "Black Panther", year: 2018, nowShowing: true },
  { titleUz: "Qasoskorlar: Abadiyat jangi", titleEn: "Avengers: Infinity War", year: 2018, popular: true, nowShowing: true },
  { titleUz: "Chumoli-odam va Ari", titleEn: "Ant-Man and the Wasp", year: 2018, nowShowing: true },
  { titleUz: "Kapitan Marvel", titleEn: "Captain Marvel", year: 2019, nowShowing: true },
  { titleUz: "Qasoskorlar: Intiho", titleEn: "Avengers: Endgame", year: 2019, popular: true, nowShowing: true },
  { titleUz: "O'rgimchak-odam: Uydan uzoqda", titleEn: "Spider-Man: Far From Home", year: 2019, nowShowing: true },
  { titleUz: "Qora beva", titleEn: "Black Widow", year: 2021, nowShowing: true },
  { titleUz: "Shang-Chi va o'n uzuk afsonasi", titleEn: "Shang-Chi and the Legend of the Ten Rings", year: 2021, nowShowing: true },
  { titleUz: "Boqiylar", titleEn: "Eternals", year: 2021, nowShowing: true },
  { titleUz: "O'rgimchak-odam: Uyga yo'l yo'q", titleEn: "Spider-Man: No Way Home", year: 2021, popular: true, nowShowing: true },
  { titleUz: "Doktor Strenj: Telbalik multikoinotida", titleEn: "Doctor Strange in the Multiverse of Madness", year: 2022, nowShowing: true },
  { titleUz: "Tor: Sevgi va Momaqaldiroq", titleEn: "Thor: Love and Thunder", year: 2022, nowShowing: true },
  { titleUz: "Qora Pantera: Vakanda abadiy", titleEn: "Black Panther: Wakanda Forever", year: 2022, nowShowing: true },
  { titleUz: "Chumoli-odam va Ari: Kvantmaniya", titleEn: "Ant-Man and the Wasp: Quantumania", year: 2023, nowShowing: true },
  { titleUz: "Galaktika Qo'riqchilari 3", titleEn: "Guardians of the Galaxy Vol. 3", year: 2023, nowShowing: true },
  { titleUz: "Marvellar", titleEn: "The Marvels", year: 2023, nowShowing: true },
  { titleUz: "Dedpul va Suvsar", titleEn: "Deadpool & Wolverine", year: 2024, popular: true, nowShowing: true },
  { titleUz: "Momaqaldiroqlar", titleEn: "Thunderbolts*", year: 2025, comingSoon: true, nowShowing: false },
  { titleUz: "Fantastik To'rtlik: Birinchi Qadamlar", titleEn: "Fantastic Four: First Steps", year: 2025, comingSoon: true, nowShowing: false }
];

const genreTranslations = {
  "Action": "Jangari",
  "Adventure": "Sarguzasht",
  "Science Fiction": "Ilmiy-fantastik",
  "Fantasy": "Fentezi",
  "Drama": "Drama",
  "Thriller": "Triller",
  "Comedy": "Komediya",
  "Family": "Oilaviy",
  "Mystery": "Detektiv"
};

const defaultOverviewFallback = {
  "Iron Man": "Milliarder, kashfiyotchi Toni Stark afg'on g'orida asirga olinadi va u erdan chiqish uchun temir zirh yasaydi. Keyinchalik bu zirh yovuzlikka qarshi kurashish uchun xizmat qiladi.",
  "Deadpool & Wolverine": "Marvel kinematografiya koinotining eng kutilgan to'qnashuvi. Dedpul va Suvsar dunyoni qutqarish uchun g'ayrioddiy ittifoq tuzadilar."
};

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.error(`Error fetching URL: ${url}`, e);
    return null;
  }
}

async function main() {
  console.log("Seeding database starting...");

  // Clean old data
  console.log("Cleaning old database entries...");
  await prisma.seat.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.showtime.deleteMany({});
  await prisma.movie.deleteMany({});
  await prisma.admin.deleteMany({});
  await prisma.banner.deleteMany({});

  // Seed Admin
  console.log("Creating default Admin account...");
  const hashedPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.admin.create({
    data: {
      username: "admin",
      password: hashedPassword,
      name: "Marvel Admin"
    }
  });
  console.log(`Admin created: ${admin.username}`);

  // Seed Movies
  console.log("Fetching and seeding movies from TMDb...");
  const createdMovies = [];
  
  for (const item of mcuMoviesList) {
    console.log(`Processing: ${item.titleEn}...`);
    
    let movieData = {
      title: item.titleUz,
      titleEn: item.titleEn,
      genre: "Jangari, Sarguzasht",
      duration: 120,
      rating: 7.5,
      description: defaultOverviewFallback[item.titleEn] || `${item.titleUz} - Marvel kinematografiya koinotiga tegishli qiziqarli film.`,
      releaseYear: item.year,
      posterUrl: "/images/poster-placeholder.jpg",
      trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Rickroll as default fallback
      bannerUrl: "/images/backdrop-placeholder.jpg",
      isPopular: item.popular || false,
      isNowShowing: item.nowShowing || false,
      isComingSoon: item.comingSoon || false
    };

    // Search movie in TMDB
    const searchUrl = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(item.titleEn)}&year=${item.year}`;
    const searchRes = await fetchJson(searchUrl);
    
    if (searchRes && searchRes.results && searchRes.results.length > 0) {
      const bestMatch = searchRes.results[0];
      const detailsUrl = `${TMDB_BASE_URL}/movie/${bestMatch.id}?api_key=${TMDB_API_KEY}&append_to_response=videos`;
      const details = await fetchJson(detailsUrl);
      
      if (details) {
        // Map genres
        const genres = details.genres
          ? details.genres.map(g => genreTranslations[g.name] || g.name).join(", ")
          : "Jangari, Sarguzasht";

        // Find youtube trailer
        let trailerId = "dQw4w9WgXcQ";
        if (details.videos && details.videos.results && details.videos.results.length > 0) {
          const trailer = details.videos.results.find(v => v.type === "Trailer" && v.site === "YouTube");
          if (trailer) {
            trailerId = trailer.key;
          }
        }

        movieData.duration = details.runtime || 120;
        movieData.rating = parseFloat(details.vote_average ? details.vote_average.toFixed(1) : "7.5");
        movieData.description = details.overview || movieData.description;
        movieData.posterUrl = details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : movieData.posterUrl;
        movieData.bannerUrl = details.backdrop_path ? `https://image.tmdb.org/t/p/original${details.backdrop_path}` : movieData.bannerUrl;
        movieData.trailerUrl = `https://www.youtube.com/embed/${trailerId}`;
        movieData.genre = genres;
      }
    }

    const movie = await prisma.movie.create({
      data: movieData
    });
    createdMovies.push(movie);
    console.log(`Saved movie: ${movie.title} (${movie.releaseYear})`);
    
    // Sleep to avoid TMDB rate limit (small throttle)
    await sleep(200);
  }

  // Seed Showtimes for Now Showing movies
  console.log("Generating showtimes for now showing movies...");
  const halls = ["Zal 1", "IMAX", "Oltin Zal"];
  const times = ["10:30", "13:45", "17:00", "20:15", "23:00"];
  const nowShowingMovies = createdMovies.filter(m => m.isNowShowing);

  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    // Generate dates for today and the next 6 days
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + i);
    const dateStr = currentDate.toISOString().split('T')[0];

    for (const movie of nowShowingMovies) {
      // Pick 2 random times and halls per movie per day to keep showtimes rich but reasonable
      const shuffledTimes = times.sort(() => 0.5 - Math.random()).slice(0, 2);
      
      for (const time of shuffledTimes) {
        const hall = halls[Math.floor(Math.random() * halls.length)];
        // Price depending on hall: IMAX and Oltin Zal are premium
        let price = 50000;
        if (hall === "IMAX") price = 85000;
        if (hall === "Oltin Zal") price = 120000;

        // Weekend markup
        const dayOfWeek = currentDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          price += 15000; // Saturday & Sunday
        }

        await prisma.showtime.create({
          data: {
            movieId: movie.id,
            date: dateStr,
            time: time,
            hall: hall,
            price: price
          }
        });
      }
    }
  }
  console.log("Showtimes generated successfully.");

  // Seed Banners for the main slideshow
  console.log("Creating home page banners...");
  
  // Find Deadpool & Wolverine, Avengers: Endgame, Spider-Man No Way Home backdrops
  const bannerMovies = createdMovies.filter(m => 
    m.titleEn === "Deadpool & Wolverine" || 
    m.titleEn === "Avengers: Endgame" || 
    m.titleEn === "Spider-Man: No Way Home"
  );

  for (const m of bannerMovies) {
    let subtitle = "Marvel koinotining eng buyuk asarlari";
    if (m.titleEn === "Deadpool & Wolverine") subtitle = "Yilning eng shov-shuvli va qiziqarli jangi!";
    if (m.titleEn === "Avengers: Endgame") subtitle = "Afsonaviy yakunni biz bilan katta ekranda tomosha qiling";
    if (m.titleEn === "Spider-Man: No Way Home") subtitle = "Koinotlar to'qnashuvi - uch avlod birlashdi!";

    await prisma.banner.create({
      data: {
        title: m.title,
        subtitle: subtitle,
        imageUrl: m.bannerUrl,
        link: `/movies/${m.id}`,
        isActive: true
      }
    });
  }

  // Also create a custom action banner
  await prisma.banner.create({
    data: {
      title: "Dushanba Chegirma Kuni!",
      subtitle: "Barcha chiptalar uchun 30% lik chegirma aksiyasi faqat dushanba kunlari!",
      imageUrl: "https://image.tmdb.org/t/p/original/mDF4Q3P9tZ24fv6tExJ615ufb6z.jpg", // Marvel theme backdrop
      link: "/movies",
      isActive: true
    }
  });

  console.log("Banners created successfully.");
  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Database seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
