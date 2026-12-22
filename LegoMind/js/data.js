/* All content gathered from https://legomindtvk.wixsite.com/legomind — translated to EN and RU */
(() => {
  const g = (n, extra) => ({ et: `${n}. mäng${extra ? ' (' + extra.et + ')' : ''}`, en: `Game ${n}${extra ? ' (' + extra.en + ')' : ''}`, ru: `Игра ${n}${extra ? ' (' + extra.ru + ')' : ''}` });
  const run = (n) => ({ et: `${n}. väljasõit`, en: `Run ${n}`, ru: `Заезд ${n}` });
  const place = (n) => ({ et: `${n}. koht`, en: `${n}${['st', 'nd', 'rd'][n - 1] || 'th'} place`, ru: `${n} место` });

window.LM = {
  pages: [
    {
      slug: "unearthed",
      navTitle: { et: "FLL Unearthed", en: "FLL Unearthed", ru: "FLL Unearthed" },
      eyebrow: { et: "FLL 2025/2026", en: "FLL 2025/2026", ru: "FLL 2025/2026" },
      title: { et: "Kuhu minna <span class=\"grad\">tahad?</span>", en: "Where do you <span class=\"grad\">want to go?</span>", ru: "Куда ты <span class=\"grad\">хочешь пойти?</span>" },
      lead: { et: "Siit leiad infot nii meie roboti kui ka projekti kohta.", en: "Find information about our robot and innovation project here.", ru: "Здесь вы найдёте информацию о нашем роботе и инновационном проекте." },
      cards: {
        karl: {
          title: { et: "Kaevur-Karl", en: "Miner Karl", ru: "Шахтёр Карл" },
          description: { et: "Meie arheoloogi abistav robot.", en: "Our robot designed to assist archaeologists.", ru: "Наш робот-помощник археологов." },
          tag: { et: "INNOVATSIOONIPROJEKT", en: "INNOVATION PROJECT", ru: "ИННОВАЦИОННЫЙ ПРОЕКТ" },
          cta: { et: "Loe projektist", en: "Explore the project", ru: "О проекте" },
          image: "64d0afa2.png", href: "unearthed/kaevur-karl"
        },
        turbo: {
          title: { et: "Tartu Turbo", en: "Tartu Turbo", ru: "Tartu Turbo" },
          description: { et: "Meie FLL-roboti ehitus ja programmeerimine.", en: "The design and programming of our FLL robot.", ru: "Конструкция и программирование нашего робота FLL." },
          tag: { et: "ROBOTI DISAIN", en: "ROBOT DESIGN", ru: "ДИЗАЙН РОБОТА" },
          cta: { et: "Vaata robotit", en: "Explore the robot", ru: "О роботе" },
          image: "e5db9a81.jpg", href: "unearthed/tartu-turbo"
        }
      },
      sections: {}
    }
  ],
  socials: {
    youtube: "https://www.youtube.com/@TVK.LegoMind",
    instagram: "https://www.instagram.com/legomind.tvk/",
    tiktok: "https://www.tiktok.com/@legomindofficial",
    email: "legomind.tvk@gmail.com"
  },

  about: [
    { k: { et: "Meist", en: "About us", ru: "О нас" },
      t: { et: "Oleme grupp sõpru, kes osalevad FLL’i (FIRST LEGO League) võistlusel alates RePlay hooajast (2020). Meie tiim koosneb kuuest liikmest, kes alati üksteist toetavad ja probleemide korral koos lahendusi otsivad.",
           en: "We are a group of friends who have been competing in FLL (FIRST LEGO League) since the RePlay season (2020). Our team has six members who always support each other and look for solutions together when problems come up.",
           ru: "Мы — компания друзей, которая участвует в FLL (FIRST LEGO League) с сезона RePlay (2020). В нашей команде шесть участников, которые всегда поддерживают друг друга и вместе ищут решения, когда возникают проблемы." } },
    { k: { et: "Saavutused", en: "Achievements", ru: "Достижения" },
      t: { et: "Oleme osalenud mitmes FLL-i finaalis (2021–2024). 2023. aasta finaalis saavutasime robotimängus 3. koha ning 2025. aasta finaalis Roboti disaini 2. karika (Robotimängu 3. koha). Unearthed (2025/2026) hooajal saavutasime Lõuna-Eesti Meistri karika ning robotimängu karika.",
           en: "We have competed in several FLL finals (2021–2024). At the 2023 final we took 3rd place in the Robot Game, and at the 2025 final we won the 2nd place Robot Design trophy (and 3rd place in the Robot Game). In the Unearthed season (2025/2026) we won the South Estonia Champion trophy and the Robot Game trophy.",
           ru: "Мы участвовали в нескольких финалах FLL (2021–2024). В финале 2023 года мы заняли 3-е место в игре роботов, а в финале 2025 года получили кубок за 2-е место в дизайне робота (и 3-е место в игре роботов). В сезоне Unearthed (2025/2026) мы завоевали кубок чемпиона Южной Эстонии и кубок игры роботов." } },
    { k: { et: "Muud võistlused", en: "Other competitions", ru: "Другие соревнования" },
      t: { et: "Oleme osalenud ka teistel robootika võistlustel, näiteks Robotexil ja robo-jalgpallis (Delta-X).",
           en: "We have also taken part in other robotics competitions, such as Robotex and robot football (Delta-X).",
           ru: "Мы также участвовали в других соревнованиях по робототехнике, например в Robotex и робофутболе (Delta-X)." } }
  ],

  values: [
    { et: "Loovus", en: "Creativity", ru: "Креативность" },
    { et: "Arenemine", en: "Growth", ru: "Развитие" },
    { et: "Hea tiimitöö", en: "Great teamwork", ru: "Отличная командная работа" },
    { et: "Tiimitöö teiste tiimidega", en: "Teamwork with other teams", ru: "Сотрудничество с другими командами" }
  ],

  team: [
    { name: { et: "Rimo", en: "Rimo", ru: "Римо" }, img: "4708415e.jpg",
      roles: { et: ["Meeskonnajuht", "ehitaja", "strateegia planeerija", "programmeerija"], en: ["Team leader", "builder", "strategy planner", "programmer"], ru: ["Капитан команды", "конструктор", "стратег", "программист"] } },
    { name: { et: "Markus", en: "Markus", ru: "Маркус" }, img: "b2e2d104.jpg",
      roles: { et: ["Kujundaja", "uurija", "suhtleja", "meedia", "arvutimees", "ehitaja"], en: ["Designer", "researcher", "communicator", "media", "computer guy", "builder"], ru: ["Дизайнер", "исследователь", "коммуникатор", "медиа", "компьютерщик", "конструктор"] } },
    { name: { et: "Grete", en: "Grete", ru: "Грете" }, img: "b3c6528b.jpg",
      roles: { et: ["Suhtleja", "projektijuht", "uurija", "koostöö edendaja"], en: ["Communicator", "project manager", "researcher", "collaboration builder"], ru: ["Коммуникатор", "руководитель проекта", "исследователь", "организатор сотрудничества"] } },
    { name: { et: "Ott Robin", en: "Ott Robin", ru: "Отт Робин" }, img: "751ed224.jpg",
      roles: { et: ["Uurija", "strateegia planeerija", "kujundaja"], en: ["Researcher", "strategy planner", "designer"], ru: ["Исследователь", "стратег", "дизайнер"] } },
    { name: { et: "Lasse", en: "Lasse", ru: "Лассе" }, img: "6adfead1.jpg",
      roles: { et: ["Programmeerija", "ehitaja", "uurija", "strateegia planeerija"], en: ["Programmer", "builder", "researcher", "strategy planner"], ru: ["Программист", "конструктор", "исследователь", "стратег"] } },
    { name: { et: "Ranno", en: "Ranno", ru: "Ранно" }, img: "5b379944.jpg",
      roles: { et: ["Materjali otsija", "ehitaja", "strateegia planeerija"], en: ["Materials finder", "builder", "strategy planner"], ru: ["Поиск материалов", "конструктор", "стратег"] } },
    { name: { et: "Priit", en: "Priit", ru: "Прийт" }, img: "7f3538a3.jpg", mentor: true,
      roles: { et: ["Juhendaja"], en: ["Coach"], ru: ["Наставник"] } }
  ],

  news: [
    { slug: "fll-louna-eesti-eelvoor", date: "2026-02-06", img: "447b4e5b.jpg",
      title: { et: "FLL Lõuna-Eesti eelvoor", en: "FLL South Estonia qualifier", ru: "Отборочный тур FLL Южной Эстонии" },
      body: {
        et: ["31. jaanuaril toimus Lõuna-Eesti eelvoor. Saavutasime robotimängus 1. koha, pälvisime robotimängu karika ning Lõuna-Eesti eelvooru meistri karika ja saime muidugi ka edasi finaali."],
        en: ["The South Estonia qualifier took place on 31 January. We took 1st place in the Robot Game, won the Robot Game trophy and the South Estonia qualifier Champion trophy — and of course we made it through to the final."],
        ru: ["31 января прошёл отборочный тур Южной Эстонии. Мы заняли 1-е место в игре роботов, получили кубок игры роботов и кубок чемпиона отборочного тура Южной Эстонии — и, конечно, прошли в финал."] } },
    { slug: "morv-toas-101", date: "2026-01-02", img: "3948ba7d.png",
      title: { et: "Mõrv toas 101", en: "Murder in Room 101", ru: "Убийство в комнате 101" },
      body: {
        et: ["Käisime põhiväärtuste arendamiseks kõik koos Escaper põgenemistoas.", "Saime kõige raskema raskusastmega toast välja ning 8 min jäi isegi veel üle.", "Oli väga tore ja huvitav kogemus."],
        en: ["To work on our core values, the whole team went to the Escaper escape room together.", "We got out of the room on the hardest difficulty level — with 8 minutes to spare.", "It was a really fun and interesting experience."],
        ru: ["Чтобы развивать наши ключевые ценности, мы всей командой сходили в квест-комнату Escaper.", "Мы выбрались из комнаты самого сложного уровня, и у нас даже осталось 8 минут.", "Это был очень классный и интересный опыт."] } },
    { slug: "robotex-eelvoor", date: "2025-11-06", img: "6f743ac1.png",
      title: { et: "Robotex eelvoor", en: "Robotex qualifier", ru: "Отборочный тур Robotex" },
      body: {
        et: ["Homme (07.11) toimub Tallinnas TalTechi spordihoones Robotexi eelvoor, kus osaleme sumo võistlusel 4 tiimiga: LegoMind, Ei, LegoX, Mars123.", "Hoidke silma peal meie sotsiaalmeedial, et näha rohkem võistlusest!"],
        en: ["Tomorrow (07.11) the Robotex qualifier takes place at the TalTech sports hall in Tallinn, where we’re competing in sumo with 4 teams: LegoMind, Ei, LegoX and Mars123.", "Keep an eye on our social media to see more from the competition!"],
        ru: ["Завтра (07.11) в спортзале TalTech в Таллине пройдёт отборочный тур Robotex, где мы выступаем в сумо четырьмя командами: LegoMind, Ei, LegoX и Mars123.", "Следите за нашими соцсетями, чтобы увидеть больше о соревновании!"] } },
    { slug: "submerged-finaal", date: "2025-03-30", img: "aa7dbb65.jpg",
      title: { et: "SUBMERGED Finaal", en: "SUBMERGED Final", ru: "Финал SUBMERGED" },
      body: {
        et: [
          "Käisime 29.03–30.03 Viimsis FLL finaalis. Esimesel päeval oli meil üks soojendusmatš (Round 0). Saime seal 185p ja asjad ei tundunud, et lähevad hästi. Hindamine tuli pärast testiaega ning see läks enam-vähem hästi, kuid keset hindamist sai meil arvuti aku tühjaks. Lõpuks saime seal arvutile juhtme taha ja arvutita osad saime rääkida peast. Meil oli esimesel päeval ka harjutusaeg ja esimene mäng ning ka hindamine. Esimeses mängus saime 360p, siis olid tujud jälle paremad.",
          "Järgmisel päeval (30.03) tulime Artiumisse ning kohe alguses oli meil harjutusaeg, mäng, kus saime 300p, ning siis boksi külastus. Boksi külastus läks hästi. Pärast boksi hindamist oli aega ning kohtunikud olid toredad. Pärast boksi külastust läksime koos GeTTer tiimiga lõunat sööma. Pärast söömist oli meil natuke aega kuni järgmise harjutusajani ning pärast seda oli meil 3. mäng, kus saime 390p — see jäi ka meie parimaks.",
          "Pärast kõiki mänge tuli veel loosiga mäng koos vabatahtlikega — loosist tuli ka meie nimi. Vabatahtlikega mängus saime kokku 395p. Siis oli autasustamise aeg. Autasustamisel saime Roboti disaini 2. koha ning pärast saime teada, et saime ka Robotimängus 3. koha. Pärast sai veel üli-maitsvat kooki ka.",
          "FLL finaal toimus 29.03–30.03 (Viimsi Artiumis)."],
        en: [
          "On 29–30 March we went to the FLL final in Viimsi. On the first day we had a warm-up match (Round 0). We scored 185 points there and it didn’t feel like things were going well. Judging came after the test time and it went more or less fine, but in the middle of judging our laptop battery died. In the end we got the laptop plugged in, and we presented the parts without slides from memory. On the first day we also had practice time, our first game and judging. In the first game we scored 360 points, and our spirits were up again.",
          "The next day (30.03) we came to Artium and right at the start we had practice time, a game where we scored 300 points, and then the pit visit. The pit visit went well. After the pit judging we had some free time, and the judges were really nice. After that we went to lunch with team GeTTer. After lunch we had a bit of time until the next practice slot, and then came our 3rd game, where we scored 390 points — our best of the event.",
          "After all the games there was a lottery match together with volunteers — and our name was drawn. In the volunteer match we scored 395 points in total. Then it was time for the awards. We received 2nd place in Robot Design, and afterwards found out that we had also taken 3rd place in the Robot Game. After that there was some super tasty cake too.",
          "The FLL final took place on 29–30 March (at Viimsi Artium)."],
        ru: [
          "29–30 марта мы были на финале FLL в Виймси. В первый день у нас был разминочный матч (Round 0). Мы набрали там 185 очков, и казалось, что всё идёт не очень. Оценивание было после тестового времени и прошло более-менее нормально, но посреди оценивания у нашего ноутбука села батарея. В итоге мы подключили ноутбук к зарядке, а части без презентации рассказали по памяти. В первый день у нас также было тренировочное время, первая игра и оценивание. В первой игре мы набрали 360 очков, и настроение снова поднялось.",
          "На следующий день (30.03) мы приехали в Artium, и в самом начале у нас было тренировочное время, игра, где мы набрали 300 очков, а затем визит в бокс. Визит в бокс прошёл хорошо. После оценивания бокса было свободное время, а судьи были очень приятными. Потом мы пошли обедать вместе с командой GeTTer. После обеда оставалось немного времени до следующей тренировки, а затем была 3-я игра, где мы набрали 390 очков — это стало нашим лучшим результатом.",
          "После всех игр была ещё игра по жеребьёвке вместе с волонтёрами — и выпало наше имя. В игре с волонтёрами мы набрали в сумме 395 очков. Затем настало время награждения. Мы получили 2-е место за дизайн робота, а потом узнали, что заняли ещё и 3-е место в игре роботов. После этого был ещё и очень вкусный торт.",
          "Финал FLL проходил 29–30 марта (в Viimsi Artium)."] },
      scores: [[{ et: "Round 0", en: "Round 0", ru: "Раунд 0" }, 185], [g(1), 360], [g(2), 300], [g(3), 390], [{ et: "Vabatahtlikega", en: "With volunteers", ru: "С волонтёрами" }, 395]] },
    { slug: "submerged-eelvoor", date: "2025-02-08", img: "7a843c56.jpg",
      title: { et: "SUBMERGED eelvoor", en: "SUBMERGED qualifier", ru: "Отборочный тур SUBMERGED" },
      body: {
        et: ["08.02.2025 toimus Tartu teaduskeskuses AHHAA FLL 2024 Submerged eelvoor.", "LegoMind tiim lõpetas robotimängu karika ja finaali pääsmega."],
        en: ["On 08.02.2025 the FLL 2024 Submerged qualifier took place at the AHHAA Science Centre in Tartu.", "Team LegoMind finished with the Robot Game trophy and a ticket to the final."],
        ru: ["08.02.2025 в научном центре AHHAA в Тарту прошёл отборочный тур FLL 2024 Submerged.", "Команда LegoMind завершила его с кубком игры роботов и путёвкой в финал."] } },
    { slug: "wro", date: "2024-06-07", img: "782417af.png",
      title: { et: "WRO", en: "WRO", ru: "WRO" },
      body: {
        et: ["8. juunil toimus WRO ehk World Robot Olympiad. Võitsime enda vanusegrupis 1. koha. Rohkem infot saab teada meie YouTube’ist."],
        en: ["On 8 June the WRO — World Robot Olympiad — took place. We won 1st place in our age group. You can find out more on our YouTube channel."],
        ru: ["8 июня прошла WRO — Всемирная олимпиада роботов. Мы заняли 1-е место в своей возрастной группе. Подробнее — на нашем YouTube-канале."] } },
    { slug: "fll-finaal-elvas", date: "2024-04-01", img: "1feb6db3.jpg",
      title: { et: "FLL Finaal Elvas", en: "FLL Final in Elva", ru: "Финал FLL в Эльве" },
      body: {
        et: ["Seekord oli FLL finaal Elva spordihoones. Finaal kestis 2 päeva.", "Koju tagasi tulime uhkelt projekti karikaga (2. koht)."],
        en: ["This time the FLL final was held at the Elva sports hall. The final lasted 2 days.", "We came home proudly with the Innovation Project trophy (2nd place)."],
        ru: ["На этот раз финал FLL проходил в спортзале Эльвы. Финал длился 2 дня.", "Домой мы вернулись с гордостью — с кубком за проект (2-е место)."] },
      scores: [[g(1), 250], [g(2), 180], [g(3), 310]] },
    { slug: "fll-masterpiece", date: "2024-02-04", img: "026eb698.jpg",
      title: { et: "FLL MASTERPIECE", en: "FLL MASTERPIECE", ru: "FLL MASTERPIECE" },
      body: {
        et: ["02.03.2024 toimus Tartu teaduskeskuses AHHAA FLL 2024 Masterpiece eelvoor. LegoMind tiim lõpetas robotimängu karika ja finaali pääsmega."],
        en: ["On 02.03.2024 the FLL 2024 Masterpiece qualifier took place at the AHHAA Science Centre in Tartu. Team LegoMind finished with the Robot Game trophy and a ticket to the final."],
        ru: ["02.03.2024 в научном центре AHHAA в Тарту прошёл отборочный тур FLL 2024 Masterpiece. Команда LegoMind завершила его с кубком игры роботов и путёвкой в финал."] },
      scores: [[g(1, { et: "max", en: "max", ru: "макс." }), 290], [g(2), 270], [g(3), 155]] }
  ],

  awards: [
    { t: { et: "WRO SENIOR Robomission", en: "WRO SENIOR RoboMission", ru: "WRO SENIOR RoboMission" }, s: place(2), y: "2025/2026", img: "fe46854b.png" },
    { t: { et: "WRO JUNIOR Robomission", en: "WRO JUNIOR RoboMission", ru: "WRO JUNIOR RoboMission" }, s: place(2), y: "2025/2026", img: "8ac3d10f.png" },
    { t: { et: "FLL UNEARTHED eelvooru Meister", en: "FLL UNEARTHED qualifier Champion", ru: "Чемпион отборочного тура FLL UNEARTHED" }, y: "2025/2026", img: "c7b94e44.jpg" },
    { t: { et: "FLL UNEARTHED eelvooru robotimäng", en: "FLL UNEARTHED qualifier Robot Game", ru: "Игра роботов, отбор FLL UNEARTHED" }, y: "2025/2026", img: "141d2505.jpg" },
    { t: { et: "FLL eelvõistlus", en: "FLL qualifier", ru: "Отборочный тур FLL" }, s: place(1), y: "2026", img: "d8f8646b.png" },
    { t: { et: "WRO", en: "WRO", ru: "WRO" }, s: place(2), y: "2024/2025", img: "7f83ed99.png" },
    { t: { et: "FLL SUBMERGED finaal", en: "FLL SUBMERGED final", ru: "Финал FLL SUBMERGED" }, s: { et: "Robotidisain 2. koht", en: "Robot Design 2nd place", ru: "Дизайн робота, 2 место" }, y: "2024/2025", img: "1ed07063.png" },
    { t: { et: "FLL Submerged eelvoor", en: "FLL Submerged qualifier", ru: "Отборочный тур FLL Submerged" }, s: { et: "Robotimäng", en: "Robot Game", ru: "Игра роботов" }, y: "2024/2025", img: "08c9e387.png" },
    { t: { et: "DeltaX robojalgpall", en: "DeltaX robot football", ru: "DeltaX робофутбол" }, s: place(1), y: "2024", img: "58e62e76.png" },
    { t: { et: "WRO Junior", en: "WRO Junior", ru: "WRO Junior" }, s: place(2), y: "2024", img: "58e62e76.png" },
    { t: { et: "WRO", en: "WRO", ru: "WRO" }, s: place(1), y: "2024", img: "782417af.png" },
    { t: { et: "FLL MASTERPIECE finaal", en: "FLL MASTERPIECE final", ru: "Финал FLL MASTERPIECE" }, s: { et: "Innovatsiooniprojekt 2. koht", en: "Innovation Project 2nd place", ru: "Инновационный проект, 2 место" }, y: "2023/2024", img: "026eb698.jpg" },
    { t: { et: "FLL SUPERPOWERED eelvoor", en: "FLL SUPERPOWERED qualifier", ru: "Отборочный тур FLL SUPERPOWERED" }, y: "2022/2023", img: "56d125c5.jpg" },
    { t: { et: "DeltaX robojalgpall", en: "DeltaX robot football", ru: "DeltaX робофутбол" }, s: place(3), y: "2021", img: "10c1ac74.png" },
    { t: { et: "Cargo Connect eelvoor", en: "Cargo Connect qualifier", ru: "Отборочный тур Cargo Connect" }, s: { et: "Põhiväärtused 2. koht", en: "Core Values 2nd place", ru: "Ключевые ценности, 2 место" }, y: "2021", img: "122e0100.png" }
  ],

  competitions: [
    { t: "WRO", y: "2026", img: "13b96503.jpg", tag: "WRO" },
    { t: { et: "FLL Unearthed FINAAL", en: "FLL Unearthed FINAL", ru: "FLL Unearthed ФИНАЛ" }, y: "2026", img: "9de10310.jpg", tag: "FLL" },
    { t: { et: "FLL Unearthed eelvoor", en: "FLL Unearthed qualifier", ru: "FLL Unearthed, отборочный тур" }, y: "2025/2026", img: "9ef28cb3.jpg", tag: "FLL" },
    { t: { et: "FLL eelvõistlus", en: "FLL qualifier", ru: "Отборочный тур FLL" }, y: "2026", img: "518b1662.jpg", tag: "FLL" },
    { t: "Robotex", y: "2025/2026", img: "6f743ac1.png", tag: "Robotex" },
    { t: "FLL SUBMERGED", y: "2024/2025", img: "aa7dbb65.jpg", tag: "FLL" },
    { t: { et: "FLL SUBMERGED eelvoor", en: "FLL SUBMERGED qualifier", ru: "FLL SUBMERGED, отборочный тур" }, y: "2024/2025", img: "7a843c56.jpg", tag: "FLL" },
    { t: "DeltaX", y: "2024", img: "e9c02e96.jpg", tag: "DeltaX" },
    { t: "Robotex", y: "2024", img: "fd919f01.jpg", tag: "Robotex" },
    { t: "FLL MASTERPIECE", y: "2023/2024", img: "1feb6db3.jpg", tag: "FLL" },
    { t: "FLL SUPERPOWERED", y: "2022/2023", img: "15ea3277.jpg", tag: "FLL" },
    { t: "FLL Cargo Connect", y: "2021/2022", img: "46b2e7d4.jpg", tag: "FLL" },
    { t: "DeltaX", y: "2021/2022", img: "d748a714.jpg", tag: "DeltaX" },
    { t: "Robotex", y: "2021/2022", img: "6f743ac1.png", tag: "Robotex" },
    { t: "FLL RePlay", y: "2021/2022", img: "bba52b21.png", tag: "FLL" }
  ],

  shirts: [
    { y: "2025/2026", season: "Unearthed", imgs: ["c3ff5cac.png", "5f564ec7.png", "2baa1a1f.png", "847342e3.png"] },
    { y: "2024/2025", season: "Submerged", imgs: ["c17d1652.png", "44654bf3.png"] },
    { y: "2023/2024", season: "Masterpiece", imgs: ["c07c2185.png", "8006cd2d.png"] },
    { y: "2022/2023", season: "Superpowered", imgs: ["d34eb75c.jpg", "a091c39a.jpg"] },
    { y: "2020/2021", season: "RePlay", imgs: ["aa26e7db.png"] }
  ],

  karl: {
    quotes: [
      { q: { et: "Sellise töö puhul võiks robot aidata nö „labidatööd“ vähendada. Samas peaks ka šurfide kaevamise juures olema arheoloogi pilk kogu aeg juures, sest pinnasekihte ja võimalikke leide tuleb pidevalt hinnata. Robot ei asendaks arheoloogi otsuseid, kuid võiks muuta välitööd füüsiliselt kergemaks.",
             en: "In this kind of work, a robot could help reduce the so-called “shovel work”. At the same time, an archaeologist should always keep an eye on test-pit digging, because soil layers and possible finds have to be assessed constantly. A robot wouldn’t replace the archaeologist’s decisions, but it could make fieldwork physically easier.",
             ru: "В такой работе робот мог бы помочь сократить так называемую «работу лопатой». При этом при раскопке шурфов археолог всё время должен быть рядом, потому что слои грунта и возможные находки нужно постоянно оценивать. Робот не заменит решений археолога, но может сделать полевые работы физически легче." },
        a: { et: "Mairi Kaseorg", en: "Mairi Kaseorg", ru: "Майри Касеорг" }, r: { et: "arheoloog", en: "archaeologist", ru: "археолог" } },
      { q: { et: "Troopilistel maadel, aga ka Eesti kuumematel suvedel kimbutab palavus, meie talvel aga samuti pakane – mõlemad inimeste jaoks keerulised tingimused. Temperatuuridele vastupidav masin võib siin olla tõepoolest abiks, vältimaks inimestel päikesepistet, dehüdreerumist või hoopis külmakahjustusi.",
             en: "In tropical countries, but also during hotter Estonian summers, the heat is a real problem — and in our winters, so is the frost. Both are tough conditions for people. A machine that can withstand these temperatures could truly help here, protecting people from sunstroke, dehydration or even frostbite.",
             ru: "В тропических странах, да и жарким эстонским летом, мучает жара, а нашей зимой — мороз. И то и другое — тяжёлые условия для людей. Машина, устойчивая к таким температурам, действительно может помочь, защищая людей от солнечного удара, обезвоживания или обморожения." },
        a: { et: "Anti Lillak", en: "Anti Lillak", ru: "Анти Лиллак" }, r: { et: "ERM-i muuseumiõpetaja", en: "museum educator, Estonian National Museum", ru: "музейный педагог, Эстонский национальный музей" } }
    ],
    problems: { et: ["aeganõudvad", "füüsiliselt kurnavad", "ressursimahukad"], en: ["time-consuming", "physically exhausting", "resource-intensive"], ru: ["занимают много времени", "физически изматывают", "требуют много ресурсов"] },
    solution: {
      et: [
        "Kaevur-Karl on nutikas väljakaevamisrobot, mis on loodud šurfide (proovikaevandite) kaevamiseks.",
        "Robot kasutab spetsiaalseid väljakaevamistööriistu ning mitmesuguseid andureid pinnase omaduste tuvastamiseks ja eristamiseks.",
        "Integreeritud kaamerasüsteem skaneerib pinnast ning analüüsib selle koostist ja struktuuri.",
        "Robot on varustatud täpse ja tugeva robotkäega, mille abil teostab ta kontrollitud ja täpseid kaevetöid.",
        "Tänu nutikale juhtimissüsteemile suudab Kaevur-Karl kohandada oma töövõtteid vastavalt pinnase tüübile ja töötingimustele, tagades efektiivse ja ohutu väljakaevamise."],
      en: [
        "Kaevur-Karl (“Karl the Digger”) is a smart excavation robot designed for digging archaeological test pits.",
        "The robot uses specialised excavation tools and a range of sensors to detect and distinguish soil properties.",
        "An integrated camera system scans the ground and analyses its composition and structure.",
        "The robot is equipped with a precise and strong robotic arm that it uses to carry out controlled, accurate digging.",
        "Thanks to its smart control system, Kaevur-Karl can adapt its techniques to the soil type and working conditions, ensuring efficient and safe excavation."],
      ru: [
        "Kaevur-Karl («Карл-копатель») — умный робот для раскопок, созданный для рытья археологических шурфов (пробных раскопов).",
        "Робот использует специальные инструменты для раскопок и различные датчики для определения и различения свойств грунта.",
        "Встроенная система камер сканирует грунт и анализирует его состав и структуру.",
        "Робот оснащён точной и сильной роботизированной рукой, с помощью которой он выполняет контролируемые и аккуратные земляные работы.",
        "Благодаря умной системе управления Kaevur-Karl может подстраивать приёмы работы под тип грунта и условия, обеспечивая эффективные и безопасные раскопки."]
    }
  },

  turbo: {
    build: {
      et: "Robot on kompaktne. 2 väikest ja 2 suurt mootorit. Kergesti vahetatavad lisad. Ajuks on Spike Prime aju, väljasõitudel kasutame güroskoopi ning programmeerimisel myblocke ja kommentaare.",
      en: "The robot is compact: 2 small and 2 large motors, with easily swappable attachments. Its brain is a Spike Prime hub; on runs we use the gyro sensor, and in programming we use My Blocks and comments.",
      ru: "Робот компактный: 2 маленьких и 2 больших мотора, легко заменяемые насадки. Его «мозг» — хаб Spike Prime; в заездах мы используем гироскоп, а в программировании — My Blocks и комментарии." },
    program: {
      et: "Kasutame güro-myblocke, et robot sõidaks otse ja keeraks täpsemini. Programmi on ka lisatud kommentaarid.",
      en: "We use gyro My Blocks so the robot drives straight and turns more precisely. The program also includes comments.",
      ru: "Мы используем гироскопические My Blocks, чтобы робот ехал прямо и поворачивал точнее. В программу также добавлены комментарии." },
    runs: [[run(1), 45], [run(2), 70], [run(3), 60], [run(4), 40], [run(5), 25], [run(6), 30], [run(7), 120], [run(8), 60], [run(9), 25], [{ et: "Lisapunktid", en: "Bonus points", ru: "Бонусные очки" }, 70]],
    total: 545
  }
};
})();
