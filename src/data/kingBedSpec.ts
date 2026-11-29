import { ProductBrochureSpec } from '../types/product';

export const KING_BED_SPEC: ProductBrochureSpec = {
  id: 'jatayu-garud-king-01',
  editionNumber: 'Edition 01',
  collectionName: 'Prithvi Architectural Series',
  name: 'The Garud King Bed',
  subtitle: 'Solid Hardwood Twin-Wing Piston Storage Bed + Matched Garud Bedside Tables',
  category: 'Bedroom Architecture',
  summary:
    'Solid-timber King bed with 2 center-hinged "Garuda Wing" piston-assisted lifting halves over a 760L 4-bay storage vault and 110 mm sweeper clearance—paired with matched Garud Bedside Tables.',
  story:
    'True to Jatayu’s wingspan, the Garud King Bed splits its deck along a central solid-wood spine into two independent piston-assisted wings. Lift just the Left Wing, Right Wing, or both at 38° to access 760 litres of dust-sealed storage while keeping 110 mm open floor clearance underneath.',
  dimensionsMm: {
    overallLengthMm: 2158,
    overallWidthMm: 1940,
    headboardHeightMm: 1060,
    platformTopHeightMm: 380,
    underbedClearanceMm: 110, // 4.3" clear floor height for jhadu, mop & robot vacuums
    railHeightMm: 270, // Deep solid-wood storage vault perimeter
    railThicknessMm: 52,
    headboardDepthMm: 118,
    headboardReclineDeg: 6.5,
    mattressLengthMm: 1981, // 78.0" Standard King
    mattressWidthMm: 1829, // 72.0" Standard King
    recommendedMattressHeightMm: 254, // 10.0"
    mattressRecessDepthMm: 45,
    cavityLengthMm: 1988,
    cavityWidthMm: 1836,
    slatTopHeightMm: 335,
    sleepingSurfaceHeightMm: 589, // 23.2" ergonomic luxury sit/stand height
    slatCount: 14,
    slatWidthMm: 72,
    slatThicknessMm: 20,
    slatGapMm: 72,
    legInsetMm: 42,
    legTopWidthMm: 68,
    legBottomWidthMm: 44,
    storageInternalDepthMm: 210, // 8.3" clear height above solid T&G floor boards
    storageVolumeLitres: 760, // 4 organized dust-sealed compartments
    hydraulicLiftAngleDeg: 38, // 2 center-hinged Garuda Wing halves × 2 gas pistons each (4 total)
  },
  companionSideTable: {
    name: 'The Garud Bedside Table',
    subtitle: 'Matched Companion Nightstand with Gallery Tray Top, Dovetail Drawer & Slatted Shelf',
    summary:
      'Proportioned specifically for the Garud Storage Bed: its 560 mm tray surface sits level with a 10" mattress while its 110 mm slatted shelf continues the bed’s sweeper-friendly floating shadow line.',
    dimensionsMm: {
      widthMm: 500, // 19.7"
      depthMm: 420, // 16.5"
      heightMm: 560, // 22.0" (ergonomically paired with 589mm / 23.2" mattress top)
      trayLipHeightMm: 12,
      drawerCaseHeightMm: 148,
      lowerShelfHeightMm: 110, // Exact 110mm datum match with bed underbedClearanceMm!
      legTopWidthMm: 44,
      legBottomWidthMm: 28,
      bedsideGapMm: 85, // 3.3" breathing gap for duvet drape & sheet tuck
      totalSuiteWidthSingleMm: 2525, // 1940 + 85 + 500 = 99.4"
      totalSuiteWidthPairMm: 3110, // 1940 + 2 * (85 + 500) = 122.4" (10' 2.4")
    },
    singlePriceINR: 24000,
    pairPriceINR: 44000,
    weightKg: {
      light: 16,
      dark: 18,
    },
    specs: [
      {
        label: 'Datum Alignment',
        value: '560 mm (22.0") tray height · 110 mm (4.3") lower shelf datum',
        detail: 'Matches the King Bed’s 110 mm under-vault clearance and 23.2" mattress crown',
      },
      {
        label: 'Drawer Joinery',
        value: 'Solid hardwood half-blind dovetail drawer box on concealed soft-close runners',
        detail: 'Turned solid brass pull + rear cable management grommet for bedside charging',
      },
      {
        label: 'Gallery Top & Shelf',
        value: '12 mm chamfered perimeter tray lip + 5-batten slatted lower book deck',
        detail: 'Prevents glasses, watches & phones from rolling off in the dark',
      },
    ],
  },
  finishes: {
    light: {
      id: 'light',
      name: 'Natural White Ash',
      shortLabel: 'Light — Natural Ash',
      tagline: 'Pale honeyed blonde grain with raw oat linen headboard cushions',
      timberSpecies: 'Kiln-Dried Solid White Ash (8–10% moisture content)',
      oilFinish: '2-Coat Matte Botanical Hardwax Oil (Zero-VOC)',
      upholsteryName: 'Raw Oat Heavyweight Belgian Linen (480 GSM)',
      swatchHex: '#D8C1A0',
      secondarySwatchHex: '#EDE7DC',
      woodPalette: {
        base: '#D9C3A3',
        grainDark: '#BA9B73',
        grainLight: '#E7D6BC',
        roughness: 0.56,
      },
      upholsteryHex: '#EAE3D7',
      sheetHex: '#F7F4EE',
      throwHex: '#D1BFA7',
      brassHex: '#C6A368',
      sku: 'JTY-GRD-KNG-LGT',
      sideTableSku: 'JTY-GRD-NST-LGT',
      metaRetailerItemId: 'jatayu_garud_king_light_01',
    },
    dark: {
      id: 'dark',
      name: 'Smoked Nilambur Teak',
      shortLabel: 'Dark — Smoked Teak',
      tagline: 'Deep espresso-walnut heartwood paired with warm stone bouclé cushions',
      timberSpecies: 'FSC-Certified Solid Smoked Teak (8–10% moisture content)',
      oilFinish: 'Hand-Rubbed Smoked Espresso Tung & Carnauba Oil',
      upholsteryName: 'Warm Stone Textured Linen-Bouclé (540 GSM)',
      swatchHex: '#4B3121',
      secondarySwatchHex: '#CFC6B8',
      woodPalette: {
        base: '#4C3222',
        grainDark: '#2A190F',
        grainLight: '#6A4833',
        roughness: 0.5,
      },
      upholsteryHex: '#CEC4B5',
      sheetHex: '#F3EFE8',
      throwHex: '#433B36',
      brassHex: '#B69156',
      sku: 'JTY-GRD-KNG-DRK',
      sideTableSku: 'JTY-GRD-NST-DRK',
      metaRetailerItemId: 'jatayu_garud_king_dark_01',
    },
  },
  renderedPhotos: [
    {
      id: 'render-hero',
      angleKey: 'hero',
      title: 'Full Bedroom Suite — King Bed & Twin Garud Side Tables',
      caption: 'Complete 3110 mm (122.4") architectural span with matched bedside tables, alabaster lamp, and stoneware styling.',
      cameraSpec: '50mm Studio Lens · Morning Key Light',
      srcByFinish: {
        light: `${import.meta.env.BASE_URL}renders/king-bed-hero-light.png`,
        dark: `${import.meta.env.BASE_URL}renders/king-bed-hero-dark.png`,
      },
    },
    {
      id: 'render-sidetable',
      angleKey: 'sidetable',
      title: 'Companion Garud Bedside Table & Datum Alignment',
      caption: '560 mm recessed gallery tray top, flush dovetail drawer with brass pull, and 110 mm slatted shelf aligned to the bed’s sweeper clearance.',
      cameraSpec: '65mm Companion Detail · Warm Lamp Glow',
      srcByFinish: {
        light: `${import.meta.env.BASE_URL}renders/king-bed-sidetable-light.png`,
        dark: `${import.meta.env.BASE_URL}renders/king-bed-sidetable-dark.png`,
      },
    },
    {
      id: 'render-headboard',
      angleKey: 'headboard',
      title: 'Wing Headboard & Brass-Pinned Joinery',
      caption: '6.5° ergonomic reading recline with removable high-resilience upholstered cushions and solid timber crown rail.',
      cameraSpec: '85mm Macro Detail · Raking Texture Light',
      srcByFinish: {
        light: `${import.meta.env.BASE_URL}renders/king-bed-headboard-light.png`,
        dark: `${import.meta.env.BASE_URL}renders/king-bed-headboard-dark.png`,
      },
    },
    {
      id: 'render-profile',
      angleKey: 'profile',
      title: 'Floating Vault Profile & 110 mm Sweeper Clearance',
      caption: '270 mm solid-timber storage vault floating 110 mm (4.3") above the floor so mops and robot vacuums pass cleanly under.',
      cameraSpec: '70mm Side Elevation · Soft Rim Light',
      srcByFinish: {
        light: `${import.meta.env.BASE_URL}renders/king-bed-profile-light.png`,
        dark: `${import.meta.env.BASE_URL}renders/king-bed-profile-dark.png`,
      },
    },
    {
      id: 'render-structure',
      angleKey: 'structure',
      title: 'Twin "Garuda Wing" Piston Halves & 760L 4-Bay Vault',
      caption: 'Two independent center-hinged solid-wood wings open outward from each side on 4 gas pistons (2 per half) to reveal 4 dust-sealed compartments.',
      cameraSpec: '35mm Open Twin-Wing Isometric · Workshop Light',
      srcByFinish: {
        light: `${import.meta.env.BASE_URL}renders/king-bed-structure-light.png`,
        dark: `${import.meta.env.BASE_URL}renders/king-bed-structure-dark.png`,
      },
    },
  ],
  engineeringSpecs: {
    structure: [
      {
        label: 'Twin "Garuda Wing" Piston Lift',
        value: '2 independent center-hinged halves supported by 4 × 650N gas pistons (2 per wing)',
        detail: 'Half the lifting weight per side—open Left, Right, or both wings from beside the bed',
      },
      {
        label: '760L 4-Quadrant Solid Vault',
        value: 'Dust-sealed 210 mm deep vault + 110 mm (4.3") sweeper/robot-vac floor clearance',
        detail: '4 removable solid hardwood floor panels with flush brass finger-lift rings',
      },
      {
        label: '28 Half-Span Wing Slats',
        value: '28 × solid hardwood slats (14 per wing · 868 × 72 × 20 mm) in rigid wing frames',
        detail: 'Short 868 mm half-span slats eliminate mid-span flex while keeping mattress ventilated',
      },
      {
        label: 'Static Load Rating',
        value: '540 kg (1,190 lbs) sleeping + 160 kg internal vault load capacity',
        detail: '42 mm solid center hinge spine + 2 center floor leveling legs prevent sag',
      },
    ],
    materialsAndCraft: [
      {
        label: 'Timber Selection',
        value: '100% Solid Kiln-Dried Hardwood (No MDF, particleboard, or paper veneer)',
        detail: 'Matched grain batches across the King Bed and companion Garud Side Tables',
      },
      {
        label: 'Surface Protection',
        value: 'Plant-based matte hardwax oil — water, tea & ring resistant',
        detail: 'Ideal for bedside water carafes and morning coffee cups without coasters',
      },
      {
        label: 'Headboard Cushions',
        value: 'Dual-density 40D high-resilience foam + quilted organic cotton batting',
        detail: 'Zippered removable covers secured to solid timber backrest slats via leather straps',
      },
      {
        label: 'Accent Hardware',
        value: 'CNC-milled solid brass tenon pins, drawer pulls & M8 steel inserts',
        detail: 'Allows repeated disassembly & relocation without stripping wood threads',
      },
    ],
    mattressAndErgonomics: [
      {
        label: 'Mattress Standard',
        value: 'Standard King — 78" × 72" (1981 × 1829 mm)',
        detail: 'Custom US King (80" × 76") & Euro King (200 × 180 cm) milled on request',
      },
      {
        label: 'Bedside Reach Ergonomics',
        value: '560 mm (22.0") side table height vs 589 mm (23.2") mattress crown',
        detail: '85 mm (3.3") duvet clearance gap prevents bunched bedding while keeping hydraulic lift completely clear',
      },
      {
        label: 'Recommended Mattress',
        value: '8" to 12" thickness (200–305 mm); optimized for 10" (254 mm)',
        detail: '45 mm (1.8") perimeter lip keeps mattress locked squarely in place',
      },
      {
        label: 'Reading Backrest Angle',
        value: '6.5° ergonomic lumbar-thoracic recline',
        detail: 'Comfortable upright reading posture without stacked throw pillows',
      },
    ],
    deliveryAndAssembly: [
      {
        label: 'Knock-Down Packaging',
        value: 'Bed ships in 3 flat-packed cartons; Garud Side Tables ship fully assembled',
        detail: 'Fits all residential passenger lifts & narrow staircases effortlessly',
      },
      {
        label: 'Assembly Time',
        value: '18–25 minutes for King Bed; 0 minutes for Side Tables (unbox & place)',
        detail: 'Single 5 mm hex key & brass leveling glide wrench included',
      },
      {
        label: 'Net Timber Mass',
        value: 'Storage Bed: 116–128 kg · Side Table: 16–18 kg each',
        detail: 'Substantial solid-timber mass prevents shift when lifting the hydraulic vault deck',
      },
      {
        label: 'Structural & Hydraulic Warranty',
        value: '10-Year Timber Joinery + 5-Year 1200N Gas-Strut Warranty',
        detail: 'Includes complimentary 1-year hardwax oil care kit',
      },
    ],
  },
  commerce: {
    mode: 'brochure',
    indicativePriceINR: 118000,
    indicativePriceUSD: 1420,
    leadTimeWeeks: '4–5 Weeks Made-to-Order',
    warrantyYears: 10,
    madeToOrderLocation: 'Crafted in India · Small-Batch Atelier',
    instagramHandle: '@jatayu.furn',
    metaCatalogReady: true,
  },
};
