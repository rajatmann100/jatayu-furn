import { ProductBrochureSpec } from '../types/product';

export const KING_BED_SPEC: ProductBrochureSpec = {
  id: 'jatayu-garud-king-01',
  editionNumber: 'Edition 01',
  collectionName: 'Prithvi Architectural Series',
  name: 'The Garud King Bed',
  subtitle: 'Solid Hardwood Cantilever Platform Bed + Matched Garud Bedside Tables',
  category: 'Bedroom Architecture',
  summary:
    'Proportionally poised solid-timber King platform bed paired with matched Garud Bedside Tables—engineered to share a continuous 190 mm floor clearance datum, brass-pinned joinery, and mattress-level reach.',
  story:
    'Named after Jatayu’s poised wingspan, the Garud King Suite balances visual weightlessness with heirloom structural mass. Flanking Garud Bedside Tables align their lower slatted shelf to the exact 190 mm under-rail datum of the bed while positioning a recessed tray top at 535 mm—just below a 10" mattress crown for effortless nighttime reach.',
  dimensionsMm: {
    overallLengthMm: 2158,
    overallWidthMm: 1940,
    headboardHeightMm: 1040,
    platformTopHeightMm: 350,
    underbedClearanceMm: 190,
    railHeightMm: 160,
    railThicknessMm: 52,
    headboardDepthMm: 118,
    headboardReclineDeg: 6.5,
    mattressLengthMm: 1981, // 78.0" Standard King
    mattressWidthMm: 1829, // 72.0" Standard King
    recommendedMattressHeightMm: 254, // 10.0"
    mattressRecessDepthMm: 45,
    cavityLengthMm: 1988,
    cavityWidthMm: 1836,
    slatTopHeightMm: 305,
    sleepingSurfaceHeightMm: 559, // 22.0" ergonomic sit/stand height
    slatCount: 14,
    slatWidthMm: 72,
    slatThicknessMm: 20,
    slatGapMm: 72,
    legInsetMm: 42,
    legTopWidthMm: 68,
    legBottomWidthMm: 44,
  },
  companionSideTable: {
    name: 'The Garud Bedside Table',
    subtitle: 'Matched Companion Nightstand with Gallery Tray Top, Dovetail Drawer & Slatted Shelf',
    summary:
      'Proportioned specifically for the Garud King Bed: its 535 mm tray surface sits comfortably level with a 10" mattress while its 190 mm slatted shelf continues the bed’s floating horizontal shadow line.',
    dimensionsMm: {
      widthMm: 500, // 19.7"
      depthMm: 420, // 16.5"
      heightMm: 535, // 21.1" (ergonomically paired with 559mm / 22.0" mattress top)
      trayLipHeightMm: 12,
      drawerCaseHeightMm: 148,
      lowerShelfHeightMm: 190, // Exact 190mm datum match with bed underbedClearanceMm!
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
        value: '535 mm (21.1") tray height · 190 mm (7.5") lower shelf datum',
        detail: 'Matches the King Bed’s under-rail clearance and 22.0" mattress crown',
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
        light: '/renders/king-bed-hero-light.png',
        dark: '/renders/king-bed-hero-dark.png',
      },
    },
    {
      id: 'render-sidetable',
      angleKey: 'sidetable',
      title: 'Companion Garud Bedside Table & Datum Alignment',
      caption: '535 mm recessed gallery tray top, flush dovetail drawer with brass pull, and 190 mm slatted shelf aligned to the bed rail.',
      cameraSpec: '65mm Companion Detail · Warm Lamp Glow',
      srcByFinish: {
        light: '/renders/king-bed-sidetable-light.png',
        dark: '/renders/king-bed-sidetable-dark.png',
      },
    },
    {
      id: 'render-headboard',
      angleKey: 'headboard',
      title: 'Wing Headboard & Brass-Pinned Joinery',
      caption: '6.5° ergonomic reading recline with removable high-resilience upholstered cushions and solid timber crown rail.',
      cameraSpec: '85mm Macro Detail · Raking Texture Light',
      srcByFinish: {
        light: '/renders/king-bed-headboard-light.png',
        dark: '/renders/king-bed-headboard-dark.png',
      },
    },
    {
      id: 'render-profile',
      angleKey: 'profile',
      title: 'Low Elevation & Continuous 190 mm Shadow Line',
      caption: '190 mm (7.5") under-bed clearance continuing cleanly across the bedside table’s lower slatted shelf.',
      cameraSpec: '70mm Side Elevation · Soft Rim Light',
      srcByFinish: {
        light: '/renders/king-bed-profile-light.png',
        dark: '/renders/king-bed-profile-dark.png',
      },
    },
    {
      id: 'render-structure',
      angleKey: 'structure',
      title: 'Internal 14-Slat Deck, Spine & Companion Joinery',
      caption: 'Exposed structural engineering: 14 solid hardwood slats, central spine beam, and matched solid-wood nightstands.',
      cameraSpec: '35mm Structural Isometric · Workshop Light',
      srcByFinish: {
        light: '/renders/king-bed-structure-light.png',
        dark: '/renders/king-bed-structure-dark.png',
      },
    },
  ],
  engineeringSpecs: {
    structure: [
      {
        label: 'Primary Joinery',
        value: 'Mortise-and-tenon headboard with concealed heavy-gauge steel rail cleats',
        detail: 'Zero-creak EPDM acoustic isolation pads at all metal-to-timber contact points',
      },
      {
        label: 'Slat Deck System',
        value: '14 × solid hardwood slats (72 × 20 mm) on sound-dampening felt ledger',
        detail: '72 mm (2.8") spacing supports latex, hybrid, memory foam & pocket-spring warranties',
      },
      {
        label: 'Center Spine Support',
        value: 'Full-length 65 × 45 mm hardwood spine + 2 adjustable floor leveling feet',
        detail: 'Eliminates mid-span deflection on uneven stone or timber floors',
      },
      {
        label: 'Static Load Rating',
        value: '480 kg (1,058 lbs) distributed load capacity',
        detail: 'Engineered to commercial hospitality durability standards',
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
        value: '535 mm (21.1") side table height vs 559 mm (22.0") mattress crown',
        detail: '85 mm (3.3") duvet clearance gap prevents bunched bedding while keeping lamp switches in easy reach',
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
        value: 'Bed: 84–91 kg · Side Table: 16–18 kg each',
        detail: 'Substantial solid-timber mass prevents furniture shift on stone or wood floors',
      },
      {
        label: 'Structural Warranty',
        value: '10-Year Structural Joinery, Timber & Drawer Runner Warranty',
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
