# Phase 1 — xavfsizlik va sifat auditi

Audit sanasi: 2026-12-29  
Tekshirilgan manba: `main` branch, `index.html`

## Muhim topilmalar

1. **DOM-ga HTML satrlarini kiritish xavfi.** Test savollari va javoblari `innerHTML` orqali yig‘iladi. Test kontenti bazadan yoki admin yaratgan to‘plamlardan kelishi mumkin. Kontent ichida HTML belgilar bo‘lsa, u matn sifatida emas, markup sifatida talqin qilinishi mumkin. Bu saqlangan XSS xavfini keltirib chiqarishi mumkin. Test kontenti DOM elementlari va `textContent` orqali chiqarilishi, formatlash uchun esa ruxsat etilgan, sanitizatsiya qilingan format ishlatilishi kerak. Hozircha bu joylar o‘zgartirilmadi.

2. **Takrorlangan HTML ID-lar.** 124 ta ID atributi topildi, 122 tasi noyob. `profileAvatarFallback` va `profileEditAvatarFallback` ikki martadan uchraydi. Takroriy ID DOM tanlash va accessibility xatti-harakatlarini noto‘g‘ri qilishi mumkin.

3. **Inline event handlerlar.** 78 ta inline event atributi aniqlandi. Bu kodni modullashtirish, CSP siyosatini kuchaytirish va testlashni qiyinlashtiradi. Ularni bosqichma-bosqich `addEventListener` ga ko‘chirish lozim.

4. **Katta monolit fayl.** `index.html` taxminan 644 KB va 2,199 qator. CSS, ma’lumotlar, UI va biznes mantiq bitta faylda. Har bir modul ajratilganda mavjud funksiyalar uchun regressiya sinovlari zarur.

5. **Brauzerda saqlanadigan boshqaruv sozlamalari.** Admin uchun ayrim test ro‘yxati sozlamalari `localStorage` da saqlanadi. Bu sozlamalar faqat shu brauzerga tegishli; ularni serverdagi haqiqiy ruxsat nazorati o‘rnida ishlatib bo‘lmaydi. Serverdagi admin tekshiruvi va RLS asosiy himoya bo‘lishi kerak.

## Ijobiy holatlar

- Frontendda Supabase publishable key ishlatilgan; tekshirilgan faylda service-role kaliti aniqlanmadi.
- Username autentifikatsiyasi Edge Function orqali bajariladi; parolni bevosita profiles jadvaliga yozish ko‘rinmadi.
- Premium to‘lov cheki uchun fayl hajmi frontendda 2 MB bilan cheklangan. Server tomondagi cheklov va MIME tekshiruvi alohida tasdiqlanishi kerak.
- Avatar yuklashda foydalanuvchi identifikatoriga bog‘langan storage yo‘li ishlatiladi; storage policy bilan mosligi tekshirilishi kerak.

## Tavsiya etilgan tuzatish tartibi

1. Takrorlangan ID-larni aniqlab, har birini yagona qilish.
2. Test savoli, javob, izoh va mavzu matnlarini xavfsiz DOM API bilan chiqarish; HTML kerak bo‘lsa allowlist sanitizatsiyasi.
3. Inline handlerlarni modul event listenerlariga bosqichma-bosqich ko‘chirish.
4. Auth, premium, profil, test va kutubxona kodlarini alohida modullarga ajratish.
5. Har bir ajratishdan keyin mobil/desktop, light/dark, mehmon/kirgan foydalanuvchi va admin oqimlarini tekshirish.

## Chegara

Bu audit faqat statik kod tekshiruvi. U jonli penetratsion test, barcha RLS policy-larining to‘liq isboti yoki real to‘lov jarayoni testi emas. Ishlab turgan sayt, ma’lumotlar bazasi va foydalanuvchi ma’lumotlari o‘zgartirilmadi.
