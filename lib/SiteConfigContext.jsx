'use client';

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'sheba_travels_site_config_v1';

export const DEFAULT_HEADER_CONFIG = {
  brandBn: 'সেবা ট্রাভেলস ইন্টারন্যাশনাল',
  brandEn: 'Sheba Travels International',
  ctaBn: 'প্যাকেজ সাজান',
  ctaEn: 'Build Package',
  menuItems: [
    { id: 'nav-flight', labelBn: 'ফ্লাইট', labelEn: 'Flight', href: '#flight-ticketing' },
    { id: 'nav-builder', labelBn: 'ওমরাহ বিল্ডার', labelEn: 'Umrah Builder', href: '#builder' },
    { id: 'nav-packages', labelBn: 'ওমরাহ প্যাকেজ', labelEn: 'Umrah Packages', href: '#packages' },
    { id: 'nav-contact', labelBn: 'যোগাযোগ', labelEn: 'Contact', href: '#footer' },
  ],
};

export const DEFAULT_FOOTER_CONFIG = {
  address: 'TA-118/3, Gulshan Badda Link Road, Behind PRAN Center, Dhaka, Bangladesh.',
  hotline: '+৮৮০ ১৭১১-০০০০০০',
  email: 'info@shebatravels.net',
  whatsappNumber: '8801711000000',
  copyright: '© ২০২৬ Sheba Travels International. All rights reserved.',
  socials: {
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    instagram: 'https://instagram.com',
  },
  companyLinks: [
    { id: 'comp-1', labelBn: 'আমাদের সম্পর্কে', labelEn: 'About Us', href: '#' },
    { id: 'comp-2', labelBn: 'কোম্পানি প্রফাইল', labelEn: 'Company Profile', href: '#' },
    { id: 'comp-3', labelBn: 'পরিচালক পর্ষদ', labelEn: 'Board of Directors', href: '#' },
    { id: 'comp-4', labelBn: 'নোটিশ', labelEn: 'Notice', href: '#' },
    { id: 'comp-5', labelBn: 'ক্যারিয়ার', labelEn: 'Career', href: '#' },
  ],
  usefulLinks: [
    { id: 'use-1', labelBn: 'সার্কল বাংলাদেশ', labelEn: 'Cirkle Bangladesh', href: '#' },
    { id: 'use-2', labelBn: 'বিডি টিকেটস', labelEn: 'BD Tickets', href: '#' },
    { id: 'use-3', labelBn: 'সেবা শপ', labelEn: 'Sheba Shop', href: '#' },
    { id: 'use-4', labelBn: 'বিঞ্জ কাফেলা', labelEn: 'Binge Kafela', href: '#' },
  ],
  helpLinks: [
    { id: 'help-1', labelBn: 'সাপোর্ট চ্যানেল', labelEn: 'Speak Up Channel', href: '#' },
    { id: 'help-2', labelBn: 'ফেক ওয়েবসাইট রিপোর্ট', labelEn: 'Report A Fake Website', href: '#' },
    { id: 'help-3', labelBn: 'এবিএসি পলিসি', labelEn: 'ABAC Policy', href: '#' },
    { id: 'help-4', labelBn: 'গ্রাহক সহায়তা', labelEn: 'Support', href: '#builder' },
  ],
};

export const DEFAULT_VIDEOS = [
  { id: 1, title: 'নেক্সট তাওয়াফ কাফেলা ও ওমরাহ সফর — পর্ব ১', url: 'https://www.facebook.com/reel/1825493738863959' },
  { id: 2, title: 'মক্কা ও মদিনায় হাজী সাহেবদের সেবা — পর্ব ২', url: 'https://www.facebook.com/reel/1357773363088256' },
  { id: 3, title: 'ঐতিহাসিক জিয়ারাহ ও কাফেলা অভিজ্ঞতা — পর্ব ৩', url: 'https://www.facebook.com/reel/900351346452681' },
  { id: 4, title: 'পবিত্র হারাম শরীফ প্রাঙ্গণে মুহূর্ত — পর্ব ৪', url: 'https://www.facebook.com/reel/1345108714469238' },
  { id: 5, title: 'ওমরাহ প্রশিক্ষণ ও গাইডলাইন — পর্ব ৫', url: 'https://www.facebook.com/reel/1669970890730909' },
  { id: 6, title: 'সেবা ট্রাভেলস ইন্টারন্যাশনাল কাফেলা — পর্ব ৬', url: 'https://www.facebook.com/reel/4396504207270768' },
];

export const DEFAULT_UMRAH_PACKAGES = [
  {
    id: 'pkg-economy-7d',
    bannerTheme: 'emerald',
    isFeatured: false,
    badgeBn: 'জনপ্রিয়',
    badgeEn: 'Popular',
    bannerNoteBn: 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
    bannerNoteEn: 'Complete Makkah & Madinah Journey',
    categoryLabelBn: 'ওমরাহ প্যাকেজ',
    categoryLabelEn: 'Umrah Package',
    durationBn: '৭ রাত / ৮ দিন',
    durationEn: '7 Nights / 8 Days',
    titleBn: '৭ দিনের সাশ্রয়ী ওমরাহ প্যাকেজ',
    titleEn: '7 Days Economy Umrah Package',
    subtitleBn: 'মক্কা ৩★ হোটেল (হারাম থেকে ৬০০মি)',
    subtitleEn: 'Makkah 3★ Hotel (600m from Haram)',
    makkahHotelBn: 'মক্কা ৩★ হোটেল (হারাম থেকে ৬০০মি)',
    makkahHotelEn: 'Makkah 3★ Hotel (600m from Haram)',
    madinahHotelBn: 'মদিনা ৩★ হোটেল (নববী থেকে ৩৫০মি)',
    madinahHotelEn: 'Madinah 3★ Hotel (350m from Nabawi)',
    price: 139000,
    priceLabelBn: 'প্যাকেজ মূল্য (জনপ্রতি)',
    priceLabelEn: 'Starting per person',
    ctaBn: 'বুকিং করুন →',
    ctaEn: 'Book Now →',
    ctaHref: '#builder',
    highlightsBn: 'ওমরাহ ভিসা ও ইন্স্যুরেন্স, এয়ার টিকেট, এসি ট্রান্সফার ও জিয়ারাহ',
    highlightsEn: 'Umrah visa & insurance, airfare, AC transfers & Ziyarah',
  },
  {
    id: 'pkg-comfort-10d',
    bannerTheme: 'royal',
    isFeatured: true,
    badgeBn: 'বেস্ট ভ্যালু',
    badgeEn: 'Best Value',
    bannerNoteBn: 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
    bannerNoteEn: 'Complete Makkah & Madinah Journey',
    categoryLabelBn: 'ওমরাহ প্যাকেজ',
    categoryLabelEn: 'Umrah Package',
    durationBn: '১০ রাত / ১১ দিন',
    durationEn: '10 Nights / 11 Days',
    titleBn: '১০ দিনের কমফোর্ট ওমরাহ প্যাকেজ',
    titleEn: '10 Days Comfort Umrah Package',
    subtitleBn: 'মক্কা ৪★ হোটেল (হারাম থেকে ২৫০মি)',
    subtitleEn: 'Makkah 4★ Hotel (250m from Haram)',
    makkahHotelBn: 'মক্কা ৪★ হোটেল (হারাম থেকে ২৫০মি)',
    makkahHotelEn: 'Makkah 4★ Hotel (250m from Haram)',
    madinahHotelBn: 'মদিনা ৪★ হোটেল (নববী থেকে ১৫০মি)',
    madinahHotelEn: 'Madinah 4★ Hotel (150m from Nabawi)',
    price: 178000,
    priceLabelBn: 'প্যাকেজ মূল্য (জনপ্রতি)',
    priceLabelEn: 'Starting per person',
    ctaBn: 'বুকিং করুন →',
    ctaEn: 'Book Now →',
    ctaHref: '#builder',
    highlightsBn: 'ওমরাহ ভিসা, এয়ার টিকেট, ব্রেকফাস্ট, ট্রান্সফার ও গাইডেড জিয়ারাহ',
    highlightsEn: 'Umrah visa, airfare, breakfast, transfers & guided Ziyarah',
  },
  {
    id: 'pkg-premium-14d',
    bannerTheme: 'gold',
    isFeatured: false,
    badgeBn: 'ভিআইপি',
    badgeEn: 'VIP',
    bannerNoteBn: 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
    bannerNoteEn: 'Complete Makkah & Madinah Journey',
    categoryLabelBn: 'ওমরাহ প্যাকেজ',
    categoryLabelEn: 'Umrah Package',
    durationBn: '১৪ রাত / ১৫ দিন',
    durationEn: '14 Nights / 15 Days',
    titleBn: '১৪ দিনের প্রিমিয়াম ওমরাহ প্যাকেজ',
    titleEn: '14 Days Premium Umrah Package',
    subtitleBn: 'মক্কা ৫★ ক্লক টাওয়ার / নিকটবর্তী',
    subtitleEn: 'Makkah 5★ Clock Tower / Nearby',
    makkahHotelBn: 'মক্কা ৫★ ক্লক টাওয়ার / নিকটবর্তী',
    makkahHotelEn: 'Makkah 5★ Clock Tower / Nearby',
    madinahHotelBn: 'মদিনা ৫★ মার্কাজিয়া হোটেল',
    madinahHotelEn: 'Madinah 5★ Markazia Hotel',
    price: 245000,
    priceLabelBn: 'প্যাকেজ মূল্য (জনপ্রতি)',
    priceLabelEn: 'Starting per person',
    ctaBn: 'বুকিং করুন →',
    ctaEn: 'Book Now →',
    ctaHref: '#builder',
    highlightsBn: 'ডাইরেক্ট ফ্লাইট অপশন, ৫★ হোটেল, প্রাইভেট ট্রান্সফার ও বিশেষ মুয়াল্লিম',
    highlightsEn: 'Direct flight option, 5★ hotels, private transfer & dedicated Muallim',
  },
];

export const DEFAULT_BUILDER_STEPS = [
  {
    id: 'step-duration',
    key: 'duration',
    titleBn: '১. সফরের সময়কাল নির্বাচন করুন',
    titleEn: '1. Choose Trip Duration',
    options: [
      { id: '7d', days: 7, labelBn: '৭ দিনের পরিকল্পনা', labelEn: '7 Days Plan', descBn: 'সংক্ষিপ্ত ওমরাহ সফর', descEn: 'Short Umrah trip', price: 36000 },
      { id: '10d', days: 10, labelBn: '১০ দিনের পরিকল্পনা', labelEn: '10 Days Plan', descBn: 'স্ট্যান্ডার্ড ওমরাহ সফর', descEn: 'Standard Umrah trip', price: 45000 },
      { id: '14d', days: 14, labelBn: '১৪ দিনের পরিকল্পনা', labelEn: '14 Days Plan', descBn: 'পূর্ণাঙ্গ মক্কা ও মদিনা সফর', descEn: 'Complete Makkah & Madinah stay', price: 56000 },
    ],
  },
  {
    id: 'step-flight',
    key: 'flight',
    titleBn: '২. ফ্লাইটের ধরন নির্বাচন করুন',
    titleEn: '2. Select Flight Type',
    options: [
      { id: 'transit', labelBn: 'ট্রানজিট ফ্লাইট', labelEn: 'Transit Flight', descBn: 'সাশ্রয়ী এয়ারলাইন অপশন', descEn: 'Budget-friendly airline option', price: 85000 },
      { id: 'direct', labelBn: 'ডাইরেক্ট ফ্লাইট', labelEn: 'Direct Flight', descBn: 'সরাসরি ঢাকা – জেদ্দা/মদিনা', descEn: 'Direct Dhaka – Jeddah/Madinah', price: 105000 },
    ],
  },
  {
    id: 'step-visa',
    key: 'visa',
    titleBn: '৩. ভিসা ও ইন্স্যুরেন্স নির্বাচন করুন',
    titleEn: '3. Select Visa & Insurance',
    options: [
      { id: 'umrah_ins', labelBn: 'ইন্স্যুরেন্সসহ ওমরাহ ভিসা', labelEn: 'Umrah Visa with Insurance', descBn: 'সৌদি ওমরাহ ভিসা ও হেলথ ইন্স্যুরেন্স', descEn: 'Saudi Umrah visa & health insurance', price: 18000 },
      { id: 'tourist_ins', labelBn: 'ট্যুরিস্ট / মাল্টিপল ভিসা', labelEn: 'Tourist / Multiple Visa', descBn: '১ বছর মেয়াদী ভিসা ও ইন্স্যুরেন্স', descEn: '1-year validity visa & insurance', price: 24000 },
    ],
  },
  {
    id: 'step-hotel',
    key: 'hotel',
    isOneTime: true,
    multiplyByDuration: true,
    titleBn: '৪. মক্কা ও মদিনার হোটেল নির্বাচন করুন',
    titleEn: '4. Choose Makkah & Madinah Hotel',
    options: [
      {
        id: 'hotel_3star',
        labelBn: 'মক্কা ও মদিনা ৩★ স্ট্যান্ডার্ড হোটেল',
        labelEn: 'Makkah & Madinah 3★ Standard Hotel',
        descBn: 'মক্কা হারাম থেকে ৬০০-৮০০মি এবং মদিনা নববী থেকে ৩০০-৫০০মি (প্রতি দিনের হারে হিসাব হবে)',
        descEn: 'Makkah 600-800m from Haram & Madinah 300-500m from Nabawi (multiplied by trip days)',
        price: 3500,
      },
      {
        id: 'hotel_4star',
        labelBn: 'মক্কা ও মদিনা ৪★ প্রিমিয়াম হোটেল',
        labelEn: 'Makkah & Madinah 4★ Premium Hotel',
        descBn: 'মক্কা হারাম থেকে ২৫০-৪০০মি এবং মদিনা নববী থেকে ১৫০-২৫০মি (প্রতি দিনের হারে হিসাব হবে)',
        descEn: 'Makkah 250-400m from Haram & Madinah 150-250m from Nabawi (multiplied by trip days)',
        price: 6500,
      },
      {
        id: 'hotel_5star',
        labelBn: 'মক্কা ও মদিনা ৫★ ক্লক টাওয়ার / মার্কাজিয়া হোটেল',
        labelEn: 'Makkah & Madinah 5★ Clock Tower / Markazia Hotel',
        descBn: 'হারাম চত্বর ও মসজিদে নববীর একদম নিকটে (প্রতি দিনের হারে হিসাব হবে)',
        descEn: 'Steps from Masjid al-Haram & Masjid an-Nabawi (multiplied by trip days)',
        price: 12000,
      },
    ],
  },
  {
    id: 'step-room',
    key: 'room',
    isOneTime: true,
    titleBn: '৫. রুম শেয়ারিং ধরন নির্বাচন করুন',
    titleEn: '5. Select Room Sharing',
    options: [
      { id: 'quad', labelBn: '৪ বেড শেয়ারিং (Quad)', labelEn: 'Quad Sharing (4 Beds)', descBn: 'প্রতি রুমে ৪ জন', descEn: '4 pilgrims per room', price: 0 },
      { id: 'triple', labelBn: '৩ বেড শেয়ারিং (Triple)', labelEn: 'Triple Sharing (3 Beds)', descBn: 'প্রতি রুমে ৩ জন', descEn: '3 pilgrims per room', price: 7000 },
      { id: 'double', labelBn: '২ বেড প্রাইভেট (Double)', labelEn: 'Double Private (2 Beds)', descBn: 'দম্পতি বা পরিবারের জন্য', descEn: 'Ideal for couples or families', price: 16000 },
    ],
  },
  {
    id: 'step-transport',
    key: 'transport',
    isOneTime: true,
    titleBn: '৬. সৌদি আরবে যাতায়াত ব্যবস্থা',
    titleEn: '6. Saudi Local Transport',
    options: [
      { id: 'bus', labelBn: 'গ্রুপ এসি বাস ট্রান্সফার', labelEn: 'Group AC Bus Transfer', descBn: 'জেদ্দা – মক্কা – মদিনা এসি বাস', descEn: 'Jeddah – Makkah – Madinah AC bus', price: 0 },
      { id: 'private_car', labelBn: 'প্রাইভেট জিএমসি / কার', labelEn: 'Private GMC / Car', descBn: 'পরিবারের জন্য আলাদা গাড়ি', descEn: 'Dedicated private vehicle', price: 12000 },
      { id: 'haramain_train', labelBn: 'হারামাইন হাই-স্পিড ট্রেন', labelEn: 'Haramain High-Speed Train', descBn: 'মক্কা ↔ মদিনা বুলেট ট্রেন', descEn: 'Makkah ↔ Madinah bullet train', price: 9500 },
    ],
  },
  {
    id: 'step-meal',
    key: 'meal',
    titleBn: '৭. খাবার প্যাকেজ নির্বাচন করুন',
    titleEn: '7. Select Meal Plan',
    options: [
      { id: 'no_meal', labelBn: 'খাবার ব্যতীত (Room Only)', labelEn: 'Room Only (No Meals)', descBn: 'নিজস্ব ব্যবস্থাপনায় খাবার', descEn: 'Meals on your own', price: 0 },
      { id: 'breakfast', labelBn: 'সকালের নাশতা (Breakfast)', labelEn: 'Daily Breakfast', descBn: 'হোটেল বুফে ব্রেকফাস্ট', descEn: 'Hotel buffet breakfast', price: 6500 },
      { id: 'full_board', labelBn: 'বাংলাদেশি ৩ বেলা খাবার', labelEn: '3 Bangladeshi Meals Daily', descBn: 'সকাল, দুপুর ও রাতের খাবার', descEn: 'Breakfast, lunch & dinner', price: 14500 },
    ],
  },
  {
    id: 'step-ziyarah',
    key: 'ziyarah',
    isOneTime: true,
    titleBn: '৮. মক্কা ও মদিনার জিয়ারাহ প্যাকেজ নির্বাচন করুন',
    titleEn: '8. Choose Makkah & Madinah Ziyarah Packages',
    selectionGroups: [
      { key: 'madinah', titleBn: 'মদিনা', titleEn: 'Madinah' },
      { key: 'makkah', titleBn: 'মক্কা', titleEn: 'Makkah' },
    ],
    options: [
      {
        id: 'madinah-regular',
        groupKey: 'madinah',
        labelBn: 'রেগুলার প্যাকেজ',
        labelEn: 'Regular Package',
        descBn: 'মদিনা জিয়ারাহ',
        descEn: 'Madinah ziyarat',
        price: 10000,
        detailsBn: [
          'উহুদ পাহাড় ও শহীদে উহুদ জিয়ারত',
          'মসজিদে কিবলাতাইন',
          'খন্দকের যুদ্ধের স্থান / সাত মসজিদ',
          'মসজিদে জুমা',
          'মসজিদে কুবা',
          'মসজিদে কুবার আশপাশের ঐতিহাসিক এলাকা',
        ],
        detailsEn: [
          'Mount Uhud and the Uhud martyrs site',
          'Masjid al-Qiblatayn',
          'Battle of the Trench site / Seven Mosques',
          'Masjid al-Jumuah',
          'Masjid Quba',
          'Historic area around Masjid Quba',
        ],
      },
      {
        id: 'madinah-standard',
        groupKey: 'madinah',
        labelBn: 'স্ট্যান্ডার্ড প্যাকেজ',
        labelEn: 'Standard Package',
        descBn: 'রেগুলার প্যাকেজের সব স্থানসহ',
        descEn: 'Includes all Regular Package sites',
        price: 18000,
        detailsBn: [
          'রেগুলার প্যাকেজের সব স্থান',
          'উহুদ পাহাড়ের ঐতিহাসিক আশ্রয়স্থল',
          'ওয়াদী আল-জিন / জিন পাহাড়',
          'গারস কূপ',
          'সালমান ফারসি (রা.)-এর বাগান',
          'ফাতেমা (রা.)-এর বাড়ির ঐতিহাসিক স্থান',
          'আরিস কূপ / বেরে খাতাম',
          'কুলসুম ইবনে হাদাম (রা.)-এর বাড়ির ঐতিহাসিক স্থান',
          'আবু আইয়ুব আনসারি (রা.)-এর বাড়ির ঐতিহাসিক স্থান',
          'মসজিদে সুকাইয়া',
        ],
        detailsEn: [
          'All Regular Package sites',
          'Historic shelter site on Mount Uhud',
          'Wadi al-Jinn / Jinn Mountain',
          'Bir Ghars',
          'Garden of Salman al-Farsi (RA)',
          'Historic site of Fatimah (RA)’s house',
          'Bir Aris / Bi’r Khatam',
          'Historic site of Kulthum ibn Hadam (RA)’s house',
          'Historic site of Abu Ayyub al-Ansari (RA)’s house',
          'Masjid al-Suqya',
        ],
      },
      {
        id: 'madinah-premium',
        groupKey: 'madinah',
        labelBn: 'প্রিমিয়াম প্যাকেজ — মদিনা ও সাংস্কৃতিক অভিজ্ঞতা',
        labelEn: 'Premium Package — Madinah & Cultural Experience',
        descBn: 'স্ট্যান্ডার্ড প্যাকেজের নির্বাচিত গুরুত্বপূর্ণ স্থানসহ',
        descEn: 'Includes selected key Standard Package sites',
        price: 30000,
        detailsBn: [
          'স্ট্যান্ডার্ড প্যাকেজের নির্বাচিত গুরুত্বপূর্ণ সব স্থান',
          'রাওহা কূপ',
          'শিফা কূপ ও পানি সংগ্রহ',
          'মসজিদে আরিশ',
          'বদর যুদ্ধের ময়দানের ঐতিহাসিক অংশ',
          'উটের খামার ও ঘোড়া নির্বাচন কেন্দ্র পরিদর্শন',
          'সৌদি কফি ও খেজুরের অভিজ্ঞতা',
          'ঐতিহ্যবাহী আরবীয় আতিথেয়তার অভিজ্ঞতা',
        ],
        detailsEn: [
          'Selected key sites from the Standard Package',
          'Bir Rawha',
          'Bir Shifa and water collection',
          'Masjid al-Arish',
          'Historic area of the Battle of Badr',
          'Visit to a camel farm and horse selection center',
          'Saudi coffee and dates experience',
          'Traditional Arab hospitality experience',
        ],
      },
      {
        id: 'madinah-super-premium',
        groupKey: 'madinah',
        labelBn: 'সুপার প্রিমিয়াম — মদিনা, বদর ও তাবুক',
        labelEn: 'Super Premium — Madinah, Badr & Tabuk',
        descBn: 'মদিনা, বদর ও তাবুকের বিস্তৃত ঐতিহাসিক ও সাংস্কৃতিক ভ্রমণ',
        descEn: 'Extended historical and cultural visits in Madinah, Badr and Tabuk',
        price: 50000,
        detailsBn: [
          'রেগুলার প্যাকেজের সব গুরুত্বপূর্ণ স্থান',
          'স্ট্যান্ডার্ড প্যাকেজের বিস্তারিত ঐতিহাসিক স্থান',
          'প্রিমিয়াম প্যাকেজের আরবীয় সাংস্কৃতিক অভিজ্ঞতা',
          'উটের খামার ও ঘোড়া নির্বাচন কেন্দ্র পরিদর্শন',
          'আরবীয় ঘোড়া প্রদর্শনী',
          'বদর: বদর যুদ্ধের ময়দান, শহীদে বদর জিয়ারত ও ঐতিহাসিক এলাকা',
          'বদরের সঙ্গে সম্পর্কিত ঐতিহাসিক স্থানসমূহ',
          'তাবুক শহর ও তাবুক দুর্গ',
          'আল-তাওবা মসজিদ',
          'আইন সুকরাহ / তাবুকের ঐতিহাসিক স্থানসমূহ',
          'তাবুকের ঐতিহ্যবাহী এলাকা',
        ],
        detailsEn: [
          'All key Regular Package sites',
          'The detailed historic sites from the Standard Package',
          'Arab cultural experiences from the Premium Package',
          'Visit to a camel farm and horse selection center',
          'Arabian horse show',
          'Badr: battlefield, visit to the Badr martyrs and historic area',
          'Other historic sites associated with Badr',
          'Tabuk city and Tabuk Castle',
          'Al-Tawbah Mosque',
          'Ayn Sukrah / historic sites in Tabuk',
          'Traditional heritage areas of Tabuk',
        ],
      },
      {
        id: 'makkah-regular',
        groupKey: 'makkah',
        labelBn: 'রেগুলার প্যাকেজ',
        labelEn: 'Regular Package',
        descBn: 'মক্কা জিয়ারাহ',
        descEn: 'Makkah ziyarat',
        price: 10000,
        detailsBn: [
          'জাবালে নূর ও গারে হেরা',
          'জাবালে সাওর',
          'আরাফাত / জাবালুর রহমান',
          'মিনা',
          'মসজিদে খায়েফ',
          'মুজদালিফা',
          'মসজিদে নামিরাহ',
          'জান্নাতুল মুয়াল্লা',
          'মসজিদে জিন',
          'হুদাইবিয়াহ ঐতিহাসিক এলাকা',
        ],
        detailsEn: [
          'Jabal al-Nour and the Cave of Hira',
          'Jabal Thawr',
          'Arafat / Jabal al-Rahmah',
          'Mina',
          'Masjid al-Khayf',
          'Muzdalifah',
          'Masjid Nimrah',
          'Jannat al-Mualla',
          'Masjid al-Jinn',
          'Historic area of Hudaybiyyah',
        ],
      },
      {
        id: 'makkah-standard',
        groupKey: 'makkah',
        labelBn: 'স্ট্যান্ডার্ড প্যাকেজ',
        labelEn: 'Standard Package',
        descBn: 'রেগুলার প্যাকেজের সব স্থানসহ',
        descEn: 'Includes all Regular Package sites',
        price: 15000,
        detailsBn: [
          'রেগুলার প্যাকেজের সব স্থান',
          'হেরা কালচারাল ডিস্ট্রিক্ট',
          'ওহি প্রদর্শনী',
          'আইন জুবাইদাহ',
          'মসজিদে শাজারাহ',
          'মসজিদে রায়াহ',
          'তানঈম / মসজিদে আয়েশা',
          'মসজিদে কাবশ',
          'মক্কার ঐতিহাসিক / হেরিটেজ মিউজিয়াম — প্রাপ্যতা অনুযায়ী',
          'ঐতিহ্যবাহী সৌদি কফি ও খেজুরের অভিজ্ঞতা',
        ],
        detailsEn: [
          'All Regular Package sites',
          'Hira Cultural District',
          'Wahi Exhibition',
          'Ayn Zubaydah',
          'Masjid Shajarah',
          'Masjid Rayah',
          'Taneem / Masjid Aisha',
          'Masjid Kabsh',
          'Makkah history / heritage museum, subject to availability',
          'Traditional Saudi coffee and dates experience',
        ],
      },
      {
        id: 'makkah-premium',
        groupKey: 'makkah',
        labelBn: 'প্রিমিয়াম প্যাকেজ — মক্কা ও জেদ্দা',
        labelEn: 'Premium Package — Makkah & Jeddah',
        descBn: 'মক্কার গুরুত্বপূর্ণ স্থান ও জেদ্দার ঐতিহাসিক ভ্রমণ',
        descEn: 'Key Makkah sites and a historic Jeddah tour',
        price: 21000,
        detailsBn: [
          'মক্কা: রেগুলার ও স্ট্যান্ডার্ড প্যাকেজের নির্বাচিত গুরুত্বপূর্ণ স্থান',
          'হেরা কালচারাল ডিস্ট্রিক্ট ও ওহি প্রদর্শনী',
          'জাবালে সাওর ও আইন জুবাইদাহ',
          'ঐতিহাসিক মক্কার অভিজ্ঞতা',
          'জেদ্দা: ঐতিহাসিক আল-বালাদ ও হেরিটেজ ওয়াকিং ট্যুর',
          'নাসিফ হাউস ও আল-মাতবুলি হাউস',
          'সুক আল-আলাওয়ি ও বায়েশেন হাউস',
          'আল-শাফেয়ি মসজিদ',
          'আল-তাইবাত মিউজিয়াম',
          'আল-রহমা মসজিদ',
          'কিং ফাহদ ফাউন্টেন',
        ],
        detailsEn: [
          'Makkah: selected key sites from the Regular and Standard Packages',
          'Hira Cultural District and Wahi Exhibition',
          'Jabal Thawr and Ayn Zubaydah',
          'Historic Makkah experience',
          'Jeddah: historic Al-Balad and heritage walking tour',
          'Naseef House and Al-Matbouli House',
          'Souq Al-Alawi and Baeshen House',
          'Al-Shafei Mosque',
          'Al-Tayebat Museum',
          'Al-Rahmah Mosque',
          'King Fahd Fountain',
        ],
      },
      {
        id: 'makkah-super-premium',
        groupKey: 'makkah',
        labelBn: 'সুপার প্রিমিয়াম — মক্কা, জেদ্দা ও তায়েফ',
        labelEn: 'Super Premium — Makkah, Jeddah & Taif',
        descBn: 'মক্কা, জেদ্দা ও তায়েফের বিস্তৃত ভ্রমণ',
        descEn: 'Extended visits in Makkah, Jeddah and Taif',
        price: 45000,
        detailsBn: [
          'হেরা কালচারাল ডিস্ট্রিক্ট',
          'গারে হেরা / জাবালে নূর',
          'জাবালে সাওর',
          'আরাফাত / জাবাল আল-রহমাহ',
          'মিনা',
          'মসজিদ আল-খায়েফ',
          'মুজদালিফা',
          'মসজিদ আল-নামিরাহ',
          'জান্নাতুল মুয়াল্লা',
          'হুদাইবিয়াহ',
          'আইন জুবাইদাহ',
        ],
        detailsEn: [
          'Hira Cultural District',
          'Cave of Hira / Jabal al-Nour',
          'Jabal Thawr',
          'Arafat / Jabal al-Rahmah',
          'Mina',
          'Masjid al-Khayf',
          'Muzdalifah',
          'Masjid al-Namirah',
          'Jannat al-Mualla',
          'Hudaybiyyah',
          'Ayn Zubaydah',
        ],
      },
    ],
  },
  {
    id: 'step-guide',
    key: 'guide',
    isOneTime: true,
    titleBn: '৯. মুয়াল্লিম ও যাত্রী সংখ্যা নির্ধারণ করুন',
    titleEn: '9. Muallim Guide & Travelers',
    isTravelerStep: true,
    options: [
      { id: 'group_muallim', labelBn: 'অভিজ্ঞ মুয়াল্লিম ও গ্রুপ গাইড', labelEn: 'Experienced Muallim & Group Guide', descBn: 'ওমরাহ পালনে সার্বক্ষণিক দিকনির্দেশনা', descEn: 'Step-by-step Umrah guidance', price: 0 },
      { id: 'dedicated_muallim', labelBn: 'পার্সোনাল ডেডিকেটেড মুয়াল্লিম', labelEn: 'Personal Dedicated Muallim', descBn: 'আপনার পরিবারের জন্য আলাদা আলেম গাইড', descEn: 'Private scholar guide for your family', price: 15000 },
    ],
  },
];

const INITIAL_STATE = {
  header: DEFAULT_HEADER_CONFIG,
  footer: DEFAULT_FOOTER_CONFIG,
  umrahPackages: DEFAULT_UMRAH_PACKAGES,
  builderSteps: DEFAULT_BUILDER_STEPS,
  videos: DEFAULT_VIDEOS,
};

const FALLBACK_CONTEXT = {
  config: INITIAL_STATE,
  hydrated: false,
  saveError: '',
  updateHeaderContent: () => {},
  addHeaderMenuItem: () => {},
  updateHeaderMenuItem: () => {},
  deleteHeaderMenuItem: () => {},
  moveHeaderMenuItem: () => {},
  updateFooterContent: () => {},
  addFooterColumnLink: () => {},
  updateFooterColumnLink: () => {},
  deleteFooterColumnLink: () => {},
  addUmrahPackage: () => {},
  updateUmrahPackage: () => {},
  deleteUmrahPackage: () => {},
  moveUmrahPackage: () => {},
  addBuilderStep: () => {},
  updateBuilderStep: () => {},
  deleteBuilderStep: () => {},
  moveBuilderStep: () => {},
  setBuilderStepOrder: () => {},
  addStepOption: () => {},
  updateStepOption: () => {},
  deleteStepOption: () => {},
  addVideo: () => {},
  updateVideo: () => {},
  deleteVideo: () => {},
  moveVideo: () => {},
};

const SiteConfigContext = createContext(null);

function migrateBuilderSteps(steps) {
  let sourceSteps = Array.isArray(steps) && steps.length ? steps : DEFAULT_BUILDER_STEPS;
  const hasLegacySplitHotels = sourceSteps.some(
    (s) => s.key === 'makkahHotel' || s.key === 'madinahHotel'
  );

  if (hasLegacySplitHotels) {
    sourceSteps = DEFAULT_BUILDER_STEPS;
  }

  const defaultZiyarahStep = DEFAULT_BUILDER_STEPS.find((step) => step.key === 'ziyarah');
  return sourceSteps.flatMap((step) => {
    if (step.key === 'ziyarah' && !Array.isArray(step.selectionGroups)) {
      return [defaultZiyarahStep];
    }

    const ziyarahGroups = (step.selectionGroups || []).filter((group) =>
      ['madinah', 'makkah'].includes(group.key)
    );
    const hasBothGroupOptions = ziyarahGroups.length === 2 &&
      ziyarahGroups.every((group) =>
        (step.options || []).some((option) => option.groupKey === group.key)
      );

    if (!hasBothGroupOptions) return [step];

    return ziyarahGroups.map((group) => ({
      ...step,
      id: `${step.id}-${group.key}`,
      key: `${step.key}-${group.key}`,
      isOneTime: step.isOneTime === undefined ? true : Boolean(step.isOneTime),
      titleBn: `${group.titleBn} জিয়ারাহ প্যাকেজ নির্বাচন করুন`,
      titleEn: `Choose ${group.titleEn} Ziyarah Package`,
      selectionGroups: undefined,
      options: (step.options || [])
        .filter((option) => option.groupKey === group.key)
        .map(({ groupKey, ...option }) => option),
    }));
  });
}

function normalizeParsedConfig(parsed, fallback) {
  return {
    header: {
      ...DEFAULT_HEADER_CONFIG,
      ...(parsed?.header || {}),
      menuItems: Array.isArray(parsed?.header?.menuItems)
        ? parsed.header.menuItems
        : DEFAULT_HEADER_CONFIG.menuItems,
    },
    footer: {
      ...DEFAULT_FOOTER_CONFIG,
      ...(parsed?.footer || {}),
      socials: {
        ...DEFAULT_FOOTER_CONFIG.socials,
        ...(parsed?.footer?.socials || {}),
      },
      companyLinks: Array.isArray(parsed?.footer?.companyLinks)
        ? parsed.footer.companyLinks
        : DEFAULT_FOOTER_CONFIG.companyLinks,
      usefulLinks: Array.isArray(parsed?.footer?.usefulLinks)
        ? parsed.footer.usefulLinks
        : DEFAULT_FOOTER_CONFIG.usefulLinks,
      helpLinks: Array.isArray(parsed?.footer?.helpLinks)
        ? parsed.footer.helpLinks
        : DEFAULT_FOOTER_CONFIG.helpLinks,
    },
    umrahPackages: Array.isArray(parsed?.umrahPackages)
      ? parsed.umrahPackages
      : fallback.umrahPackages,
    builderSteps: migrateBuilderSteps(parsed?.builderSteps),
    videos: Array.isArray(parsed?.videos)
      ? parsed.videos
      : Array.isArray(fallback?.videos)
        ? fallback.videos
        : DEFAULT_VIDEOS,
  };
}

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [saveError, setSaveError] = useState('');
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    const loadConfig = async () => {
      let localConfig = INITIAL_STATE;

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) localConfig = JSON.parse(raw);
      } catch (error) {
        console.error('Unable to read the local site configuration fallback:', error);
      }

      try {
        const response = await fetch('/backend/admin/data', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Site configuration request failed with status ${response.status}.`);
        }

        const siteData = await response.json();
        const savedConfig = siteData?.adminConfig || localConfig;
        if (!cancelled) {
          setConfig((prev) => {
            const normalized = normalizeParsedConfig(savedConfig, prev);
            return {
              ...normalized,
              videos: Array.isArray(siteData?.videos)
                ? siteData.videos
                : normalized.videos,
            };
          });
        }
      } catch (error) {
        console.error('Unable to load site configuration from MySQL:', error);
        if (!cancelled) {
          setConfig((prev) => normalizeParsedConfig(localConfig, prev));
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    };

    loadConfig();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        setConfig((prev) => normalizeParsedConfig(parsed, prev));
      } catch {
        // Ignore malformed storage updates
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const persistConfig = useCallback((nextConfig) => {
    setConfig(nextConfig);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
    } catch (error) {
      console.error('Unable to save the local site configuration fallback:', error);
    }

    saveQueue.current = saveQueue.current
      .catch(() => {})
      .then(async () => {
        const response = await fetch('/backend/admin/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adminConfig: nextConfig,
            videos: Array.isArray(nextConfig.videos) ? nextConfig.videos : [],
          }),
        });
        if (!response.ok) {
          throw new Error(`Site configuration save failed with status ${response.status}.`);
        }
        setSaveError('');
      })
      .catch((error) => {
        console.error('Unable to save site configuration to MySQL:', error);
        setSaveError(
          'Unable to save changes to the database. Check the connection and admin session.'
        );
      });
  }, []);

  // Header actions
  const updateHeaderContent = useCallback(
    (updates) => {
      persistConfig({
        ...config,
        header: { ...config.header, ...updates },
      });
    },
    [config, persistConfig]
  );

  const addHeaderMenuItem = useCallback(
    (item) => {
      const created = {
        id: `hnav-${Date.now()}`,
        labelBn: item.labelBn,
        labelEn: item.labelEn,
        href: item.href || '#',
      };
      persistConfig({
        ...config,
        header: {
          ...config.header,
          menuItems: [...config.header.menuItems, created],
        },
      });
    },
    [config, persistConfig]
  );

  const updateHeaderMenuItem = useCallback(
    (itemId, updates) => {
      persistConfig({
        ...config,
        header: {
          ...config.header,
          menuItems: config.header.menuItems.map((m) =>
            m.id === itemId ? { ...m, ...updates } : m
          ),
        },
      });
    },
    [config, persistConfig]
  );

  const deleteHeaderMenuItem = useCallback(
    (itemId) => {
      persistConfig({
        ...config,
        header: {
          ...config.header,
          menuItems: config.header.menuItems.filter((m) => m.id !== itemId),
        },
      });
    },
    [config, persistConfig]
  );

  const moveHeaderMenuItem = useCallback(
    (itemId, direction) => {
      const list = [...config.header.menuItems];
      const idx = list.findIndex((m) => m.id === itemId);
      if (idx === -1) return;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= list.length) return;
      const [picked] = list.splice(idx, 1);
      list.splice(target, 0, picked);
      persistConfig({
        ...config,
        header: { ...config.header, menuItems: list },
      });
    },
    [config, persistConfig]
  );

  // Footer actions
  const updateFooterContent = useCallback(
    (updates) => {
      persistConfig({
        ...config,
        footer: {
          ...config.footer,
          ...updates,
          socials: updates.socials
            ? { ...config.footer.socials, ...updates.socials }
            : config.footer.socials,
        },
      });
    },
    [config, persistConfig]
  );

  const addFooterColumnLink = useCallback(
    (columnKey, item) => {
      const created = {
        id: `flink-${Date.now()}`,
        labelBn: item.labelBn,
        labelEn: item.labelEn,
        href: item.href || '#',
      };
      const currentList = Array.isArray(config.footer[columnKey]) ? config.footer[columnKey] : [];
      persistConfig({
        ...config,
        footer: {
          ...config.footer,
          [columnKey]: [...currentList, created],
        },
      });
    },
    [config, persistConfig]
  );

  const updateFooterColumnLink = useCallback(
    (columnKey, itemId, updates) => {
      const currentList = Array.isArray(config.footer[columnKey]) ? config.footer[columnKey] : [];
      persistConfig({
        ...config,
        footer: {
          ...config.footer,
          [columnKey]: currentList.map((m) => (m.id === itemId ? { ...m, ...updates } : m)),
        },
      });
    },
    [config, persistConfig]
  );

  const deleteFooterColumnLink = useCallback(
    (columnKey, itemId) => {
      const currentList = Array.isArray(config.footer[columnKey]) ? config.footer[columnKey] : [];
      persistConfig({
        ...config,
        footer: {
          ...config.footer,
          [columnKey]: currentList.filter((m) => m.id !== itemId),
        },
      });
    },
    [config, persistConfig]
  );

  // Full Umrah Packages CRUD
  const addUmrahPackage = useCallback(
    (pkg) => {
      const created = {
        id: `pkg-${Date.now()}`,
        bannerTheme: pkg.bannerTheme || 'emerald',
        isFeatured: Boolean(pkg.isFeatured),
        badgeBn: pkg.badgeBn ?? 'নতুন',
        badgeEn: pkg.badgeEn ?? 'New',
        bannerNoteBn: pkg.bannerNoteBn ?? 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
        bannerNoteEn: pkg.bannerNoteEn ?? 'Complete Makkah & Madinah Journey',
        categoryLabelBn: pkg.categoryLabelBn ?? 'ওমরাহ প্যাকেজ',
        categoryLabelEn: pkg.categoryLabelEn ?? 'Umrah Package',
        durationBn: pkg.durationBn ?? '৭ রাত / ৮ দিন',
        durationEn: pkg.durationEn ?? '7 Nights / 8 Days',
        titleBn: pkg.titleBn || pkg.titleEn || '',
        titleEn: pkg.titleEn || pkg.titleBn || '',
        subtitleBn: pkg.subtitleBn ?? pkg.makkahHotelBn ?? '',
        subtitleEn: pkg.subtitleEn ?? pkg.makkahHotelEn ?? '',
        makkahHotelBn: pkg.makkahHotelBn ?? '',
        makkahHotelEn: pkg.makkahHotelEn ?? '',
        madinahHotelBn: pkg.madinahHotelBn ?? '',
        madinahHotelEn: pkg.madinahHotelEn ?? '',
        price: Number(pkg.price) || 0,
        priceLabelBn: pkg.priceLabelBn ?? 'প্যাকেজ মূল্য (জনপ্রতি)',
        priceLabelEn: pkg.priceLabelEn ?? 'Starting per person',
        ctaBn: pkg.ctaBn ?? 'বুকিং করুন →',
        ctaEn: pkg.ctaEn ?? 'Book Now →',
        ctaHref: pkg.ctaHref ?? '#builder',
        highlightsBn: pkg.highlightsBn ?? '',
        highlightsEn: pkg.highlightsEn ?? '',
      };
      persistConfig({
        ...config,
        umrahPackages: [...(config.umrahPackages || []), created],
      });
    },
    [config, persistConfig]
  );

  const updateUmrahPackage = useCallback(
    (pkgId, updates) => {
      const nextPkgs = (config.umrahPackages || []).map((p) =>
        p.id === pkgId
          ? {
              ...p,
              ...updates,
              isFeatured:
                updates.isFeatured !== undefined ? Boolean(updates.isFeatured) : Boolean(p.isFeatured),
              price: updates.price !== undefined ? Number(updates.price) || 0 : p.price,
            }
          : p
      );
      persistConfig({
        ...config,
        umrahPackages: nextPkgs,
      });
    },
    [config, persistConfig]
  );

  const deleteUmrahPackage = useCallback(
    (pkgId) => {
      const nextPkgs = (config.umrahPackages || []).filter((p) => p.id !== pkgId);
      persistConfig({
        ...config,
        umrahPackages: nextPkgs,
      });
    },
    [config, persistConfig]
  );

  const moveUmrahPackage = useCallback(
    (pkgId, direction) => {
      const list = [...(config.umrahPackages || [])];
      const idx = list.findIndex((p) => p.id === pkgId);
      if (idx === -1) return;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= list.length) return;
      const [picked] = list.splice(idx, 1);
      list.splice(target, 0, picked);
      persistConfig({
        ...config,
        umrahPackages: list,
      });
    },
    [config, persistConfig]
  );

  // Builder Step & Option CRUD
  const addBuilderStep = useCallback(
    (newStep) => {
      const id = `step-${Date.now()}`;
      const created = {
        id,
        key: newStep.key || id,
        titleBn: newStep.titleBn,
        titleEn: newStep.titleEn,
        isRequired: newStep.isRequired !== false,
        isOneTime: Boolean(newStep.isOneTime),
        multiplyByDuration: Boolean(newStep.multiplyByDuration),
        isTravelerStep: Boolean(newStep.isTravelerStep),
        options: newStep.options?.length
          ? newStep.options
          : [
              {
                id: `opt-${Date.now()}`,
                labelBn: 'স্ট্যান্ডার্ড অপশন',
                labelEn: 'Standard Option',
                descBn: 'প্যাকেজে অন্তর্ভুক্ত',
                descEn: 'Included in package',
                price: 0,
              },
            ],
      };
      persistConfig({ ...config, builderSteps: [...config.builderSteps, created] });
    },
    [config, persistConfig]
  );

  const updateBuilderStep = useCallback(
    (stepId, updates) => {
      const nextSteps = config.builderSteps.map((s) =>
        s.id === stepId ? { ...s, ...updates } : s
      );
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const deleteBuilderStep = useCallback(
    (stepId) => {
      const nextSteps = config.builderSteps.filter((s) => s.id !== stepId);
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const moveBuilderStep = useCallback(
    (stepId, direction) => {
      const idx = config.builderSteps.findIndex((s) => s.id === stepId);
      if (idx === -1) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= config.builderSteps.length) return;
      const copy = [...config.builderSteps];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      persistConfig({ ...config, builderSteps: copy });
    },
    [config, persistConfig]
  );

  const setBuilderStepOrder = useCallback(
    (stepId, order) => {
      const currentIndex = config.builderSteps.findIndex((step) => step.id === stepId);
      const targetIndex = Math.max(
        0,
        Math.min(config.builderSteps.length - 1, Number(order) - 1)
      );
      if (currentIndex === -1 || currentIndex === targetIndex) return;
      const nextSteps = [...config.builderSteps];
      const [step] = nextSteps.splice(currentIndex, 1);
      nextSteps.splice(targetIndex, 0, step);
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const addStepOption = useCallback(
    (stepId, option) => {
      const nextSteps = config.builderSteps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          options: [
            ...s.options,
            {
              id: `opt-${Date.now()}`,
              labelBn: option.labelBn,
              labelEn: option.labelEn,
              descBn: option.descBn || '',
              descEn: option.descEn || '',
              price: Number(option.price) || 0,
              ...(Number(option.days) > 0 ? { days: Math.min(365, Math.floor(Number(option.days))) } : {}),
              ...(option.groupKey ? { groupKey: option.groupKey } : {}),
            },
          ],
        };
      });
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const updateStepOption = useCallback(
    (stepId, optionId, updates) => {
      const nextSteps = config.builderSteps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          options: s.options.map((opt) =>
            opt.id === optionId
              ? {
                  ...opt,
                  ...updates,
                  price: Number(updates.price ?? opt.price) || 0,
                }
              : opt
          ),
        };
      });
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const deleteStepOption = useCallback(
    (stepId, optionId) => {
      const nextSteps = config.builderSteps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          options: s.options.filter((opt) => opt.id !== optionId),
        };
      });
      persistConfig({ ...config, builderSteps: nextSteps });
    },
    [config, persistConfig]
  );

  const addVideo = useCallback(
    (video) => {
      const created = {
        id: `video-${Date.now()}`,
        title: String(video.title || '').trim(),
        url: String(video.url || '').trim(),
      };
      persistConfig({
        ...config,
        videos: [...(Array.isArray(config.videos) ? config.videos : []), created],
      });
      return created;
    },
    [config, persistConfig]
  );

  const updateVideo = useCallback(
    (videoId, updates) => {
      const nextVideos = (Array.isArray(config.videos) ? config.videos : []).map((video) =>
        video.id === videoId
          ? {
              ...video,
              title: String(updates.title || '').trim(),
              url: String(updates.url || '').trim(),
            }
          : video
      );
      persistConfig({ ...config, videos: nextVideos });
    },
    [config, persistConfig]
  );

  const deleteVideo = useCallback(
    (videoId) => {
      const nextVideos = (Array.isArray(config.videos) ? config.videos : []).filter(
        (video) => video.id !== videoId
      );
      persistConfig({ ...config, videos: nextVideos });
    },
    [config, persistConfig]
  );

  const moveVideo = useCallback(
    (videoId, direction) => {
      const videos = [...(Array.isArray(config.videos) ? config.videos : [])];
      const index = videos.findIndex((video) => video.id === videoId);
      const nextIndex = direction === 'up' ? index - 1 : index + 1;
      if (index < 0 || nextIndex < 0 || nextIndex >= videos.length) return;
      [videos[index], videos[nextIndex]] = [videos[nextIndex], videos[index]];
      persistConfig({ ...config, videos });
    },
    [config, persistConfig]
  );

  return (
    <SiteConfigContext.Provider
      value={{
        config,
        hydrated,
        saveError,
        updateHeaderContent,
        addHeaderMenuItem,
        updateHeaderMenuItem,
        deleteHeaderMenuItem,
        moveHeaderMenuItem,
        updateFooterContent,
        addFooterColumnLink,
        updateFooterColumnLink,
        deleteFooterColumnLink,
        addUmrahPackage,
        updateUmrahPackage,
        deleteUmrahPackage,
        moveUmrahPackage,
        addBuilderStep,
        updateBuilderStep,
        deleteBuilderStep,
        moveBuilderStep,
        setBuilderStepOrder,
        addStepOption,
        updateStepOption,
        deleteStepOption,
        addVideo,
        updateVideo,
        deleteVideo,
        moveVideo,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    return FALLBACK_CONTEXT;
  }
  return ctx;
}
