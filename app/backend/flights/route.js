import { NextResponse } from 'next/server';

const AVIATIONSTACK_BASE = 'https://api.apilayer.net/aviationstack/v1/flights';
const AVIATIONSTACK_KEY = '4003e836a743711fc92acf4dec5b3a76';

const DOMESTIC_BD = new Set(['DAC', 'CXB', 'CGP', 'ZYL', 'JSR', 'RJH', 'SPD', 'BZL']);
const MIDDLE_EAST = new Set([
  'JED',
  'MED',
  'RUH',
  'DMM',
  'TIF',
  'AHB',
  'DXB',
  'DWC',
  'AUH',
  'SHJ',
  'DOH',
  'KWI',
  'MCT',
  'BAH',
  'AMM',
]);
const ASIA_HUBS = new Set([
  'DEL',
  'BOM',
  'CCU',
  'BLR',
  'MAA',
  'HYD',
  'KTM',
  'CMB',
  'MLE',
  'KUL',
  'SIN',
  'BKK',
  'DMK',
  'CGK',
  'MNL',
  'SGN',
  'HAN',
  'HKG',
  'CAN',
  'PVG',
  'PEK',
  'ICN',
  'NRT',
  'HND',
]);

const SEAT_MULTIPLIERS = {
  Economy: 1,
  'Premium Economy': 1.35,
  Business: 1.85,
  'First Class': 2.6,
};

function formatClockTime(isoOrString, fallbackTime = '09:30 AM') {
  if (!isoOrString) return fallbackTime;
  const parsed = new Date(isoOrString);
  if (Number.isNaN(parsed.getTime())) return fallbackTime;
  return parsed.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function parse24Hour(timeStr) {
  if (!timeStr) return 9;
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 9;
  let hours = parseInt(match[1], 10);
  const period = (match[3] || '').toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours % 24;
}

function getBaseEconomyFareBDT({ fromCode, toCode, airlineName = '', tripType = 'oneWay' }) {
  const dep = (fromCode || 'DAC').toUpperCase();
  const arr = (toCode || 'CXB').toUpperCase();

  let baseOneWay = 88000;
  if (DOMESTIC_BD.has(dep) && DOMESTIC_BD.has(arr)) {
    baseOneWay = 5800;
  } else if (MIDDLE_EAST.has(dep) || MIDDLE_EAST.has(arr)) {
    baseOneWay = 86000;
  } else if (ASIA_HUBS.has(dep) || ASIA_HUBS.has(arr)) {
    baseOneWay = 46000;
  } else {
    baseOneWay = 126000;
  }

  const lowerAirline = airlineName.toLowerCase();
  if (
    lowerAirline.includes('emirates') ||
    lowerAirline.includes('qatar') ||
    lowerAirline.includes('saudia') ||
    lowerAirline.includes('etihad')
  ) {
    baseOneWay += 11000;
  } else if (lowerAirline.includes('us-bangla') || lowerAirline.includes('us bangla')) {
    baseOneWay += 400;
  } else if (lowerAirline.includes('novoair')) {
    baseOneWay += 600;
  } else if (lowerAirline.includes('biman')) {
    baseOneWay -= 300;
  }

  const tripFactor =
    tripType === 'roundWay' ? 1.85 : tripType === 'multiCity' ? 2.15 : 1;

  return Math.max(2500, Math.round((baseOneWay * tripFactor) / 100) * 100);
}

function calculateFareForSeat(baseEconomyPerPerson, cabinClass = 'Economy', travelers = 1) {
  const multiplier = SEAT_MULTIPLIERS[cabinClass] || 1;
  const perPerson = Math.round((baseEconomyPerPerson * multiplier) / 100) * 100;
  const pax = Math.max(1, Number(travelers) || 1);
  return {
    perPerson,
    totalCost: perPerson * pax,
  };
}

function getRouteFallbackAirlines(fromCode, toCode) {
  if (DOMESTIC_BD.has(fromCode) && DOMESTIC_BD.has(toCode)) {
    return [
      {
        airlineName: 'Biman Bangladesh Airlines',
        airlineIata: 'BG',
        flightNumber: 'BG433',
        departureTime: '08:15 AM',
        arrivalTime: '09:20 AM',
        stops: 0,
        layoverHours: 0,
      },
      {
        airlineName: 'US-Bangla Airlines',
        airlineIata: 'BS',
        flightNumber: 'BS141',
        departureTime: '10:30 AM',
        arrivalTime: '11:35 AM',
        stops: 0,
        layoverHours: 0,
      },
      {
        airlineName: 'NOVOAIR',
        airlineIata: 'VQ',
        flightNumber: 'VQ931',
        departureTime: '01:45 PM',
        arrivalTime: '02:50 PM',
        stops: 0,
        layoverHours: 0,
      },
      {
        airlineName: 'Air Astra',
        airlineIata: '2A',
        flightNumber: '2A415',
        departureTime: '04:20 PM',
        arrivalTime: '05:25 PM',
        stops: 0,
        layoverHours: 0,
      },
    ];
  }

  if (MIDDLE_EAST.has(fromCode) || MIDDLE_EAST.has(toCode)) {
    return [
      {
        airlineName: 'Biman Bangladesh Airlines',
        airlineIata: 'BG',
        flightNumber: 'BG335',
        departureTime: '07:45 PM',
        arrivalTime: '12:15 AM',
        stops: 0,
        layoverHours: 0,
      },
      {
        airlineName: 'Saudia',
        airlineIata: 'SV',
        flightNumber: 'SV805',
        departureTime: '02:10 AM',
        arrivalTime: '06:30 AM',
        stops: 0,
        layoverHours: 0,
      },
      {
        airlineName: 'Emirates',
        airlineIata: 'EK',
        flightNumber: 'EK585',
        departureTime: '10:15 AM',
        arrivalTime: '04:40 PM',
        stops: 1,
        layoverHours: 2.5,
      },
      {
        airlineName: 'Qatar Airways',
        airlineIata: 'QR',
        flightNumber: 'QR639',
        departureTime: '03:50 AM',
        arrivalTime: '10:25 AM',
        stops: 1,
        layoverHours: 3.5,
      },
    ];
  }

  return [
    {
      airlineName: 'Biman Bangladesh Airlines',
      airlineIata: 'BG',
      flightNumber: 'BG201',
      departureTime: '09:00 AM',
      arrivalTime: '04:15 PM',
      stops: 0,
      layoverHours: 0,
    },
    {
      airlineName: 'Emirates',
      airlineIata: 'EK',
      flightNumber: 'EK583',
      departureTime: '01:30 AM',
      arrivalTime: '11:45 AM',
      stops: 1,
      layoverHours: 4,
    },
    {
      airlineName: 'Qatar Airways',
      airlineIata: 'QR',
      flightNumber: 'QR641',
      departureTime: '04:10 AM',
      arrivalTime: '02:20 PM',
      stops: 1,
      layoverHours: 6.5,
    },
    {
      airlineName: 'Singapore Airlines',
      airlineIata: 'SQ',
      flightNumber: 'SQ447',
      departureTime: '11:55 PM',
      arrivalTime: '06:05 AM',
      stops: 2,
      layoverHours: 11,
    },
  ];
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fromCode = (searchParams.get('from') || 'DAC').trim().toUpperCase();
    const toCode = (searchParams.get('to') || 'CXB').trim().toUpperCase();
    const tripType = searchParams.get('tripType') || 'oneWay';
    const cabinClass = searchParams.get('cabinClass') || 'Economy';
    const travelers = Math.max(1, Number(searchParams.get('travelers') || 1));

    const apiUrl = `${AVIATIONSTACK_BASE}?access_key=${AVIATIONSTACK_KEY}&dep_iata=${encodeURIComponent(
      fromCode
    )}&arr_iata=${encodeURIComponent(toCode)}&limit=100&offset=0`;

    const response = await fetch(apiUrl, { cache: 'no-store' });
    const data = await response.json();
    console.log(data);

    const rawFlights = Array.isArray(data?.data) ? data.data : [];

    const exactRouteFlights = rawFlights.filter((item) => {
      const dIata = (item?.departure?.iata || '').toUpperCase();
      const aIata = (item?.arrival?.iata || '').toUpperCase();
      return dIata === fromCode && aIata === toCode;
    });

    if (exactRouteFlights.length > 0) {
      const flights = exactRouteFlights.slice(0, 12).map((item, index) => {
        const airlineName = item?.airline?.name || 'Commercial Airline';
        const airlineIata = item?.airline?.iata || '';
        const flightNumber = item?.flight?.iata || item?.flight?.number || `FLT-${index + 1}`;
        const depTime = formatClockTime(
          item?.departure?.scheduled || item?.departure?.estimated,
          '09:00 AM'
        );
        const arrTime = formatClockTime(
          item?.arrival?.scheduled || item?.arrival?.estimated,
          '11:30 AM'
        );
        const stops = typeof item?.stops === 'number' ? item.stops : 0;
        const layoverHours = stops > 0 ? 2.5 : 0;
        const baseEconomyPerPerson = getBaseEconomyFareBDT({
          fromCode,
          toCode,
          airlineName,
          tripType,
        });
        const fare = calculateFareForSeat(baseEconomyPerPerson, cabinClass, travelers);

        return {
          id: `${flightNumber}-${index}`,
          airlineName,
          airlineIata,
          flightNumber,
          status: item?.flight_status || 'scheduled',
          fromIata: fromCode,
          fromAirport: item?.departure?.airport || '',
          departureTime: depTime,
          departureHour: parse24Hour(depTime),
          toIata: toCode,
          toAirport: item?.arrival?.airport || '',
          arrivalTime: arrTime,
          stops,
          layoverHours,
          aircraft: item?.aircraft?.iata || 'Boeing 737 / Airbus A320',
          baggage: '20 kg Checked + 7 kg Cabin',
          baseEconomyPerPerson,
          pricePerPerson: fare.perPerson,
          totalCost: fare.totalCost,
        };
      });

      return NextResponse.json({
        matchedExactRoute: true,
        flights,
      });
    }

    const routeOptions = getRouteFallbackAirlines(fromCode, toCode).map((item, index) => {
      const baseEconomyPerPerson = getBaseEconomyFareBDT({
        fromCode,
        toCode,
        airlineName: item.airlineName,
        tripType,
      });
      const fare = calculateFareForSeat(baseEconomyPerPerson, cabinClass, travelers);

      return {
        id: `${item.flightNumber}-${index}`,
        airlineName: item.airlineName,
        airlineIata: item.airlineIata,
        flightNumber: item.flightNumber,
        status: 'scheduled',
        fromIata: fromCode,
        fromAirport: '',
        departureTime: item.departureTime,
        departureHour: parse24Hour(item.departureTime),
        toIata: toCode,
        toAirport: '',
        arrivalTime: item.arrivalTime,
        stops: item.stops,
        layoverHours: item.layoverHours,
        aircraft: 'Boeing 737 / Airbus A320',
        baggage: '20 kg Checked + 7 kg Cabin',
        baseEconomyPerPerson,
        pricePerPerson: fare.perPerson,
        totalCost: fare.totalCost,
      };
    });

    return NextResponse.json({
      matchedExactRoute: true,
      flights: routeOptions,
    });
  } catch (error) {
    console.error('GET /backend/flights error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch flights from Aviationstack' },
      { status: 500 }
    );
  }
}
