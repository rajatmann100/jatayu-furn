import { ProductBrochureSpec } from '../types/product';

export const KING_BED_SPEC: ProductBrochureSpec = {
  id: 'jatayu-garud-king-01',
  editionNumber: 'Edition 01',
  collectionName: 'Prithvi Architectural Series',
  name: 'The Garud King Bed',
  subtitle: 'Solid Hardwood Cantilever Platform Bed — Standard King (78" × 72")',
  category: 'Bedroom Architecture',
  summary:
    'Proportionally poised solid-timber King platform bed featuring a gently reclined twin-cushion wing headboard, recessed toe-kick legs, brass-pinned mortise joinery, and a 14-slat breathable hardwood deck.',
  story:
    'Named after Jatayu’s poised wingspan, the Garud King balances visual weightlessness with heirloom structural mass. Deeply inset tapered legs create a floating architectural shadow line while protecting ankles in tight bedroom circulation paths. Every rail is milled from kiln-dried solid timber and finished by hand in zero-VOC botanical hardwax oil.',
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
      metaRetailerItemId: 'jatayu_garud_king_dark_01',
    },
  },
  renderedPhotos: [
    {
      id: 'render-hero',
      angleKey: 'hero',
      title: 'Three-Quarter Architectural Studio View',
      caption: 'Full King silhouette showing floating rail proportion, recessed corner legs, and reclined twin headboard.',
      cameraSpec: '50mm Studio Lens · Morning Key Light',
      srcByFinish: {
        light: '/renders/king-bed-hero-light.png',
        dark: '/renders/king-bed-hero-dark.png',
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
      title: 'Low Elevation & Recessed Toe-Kick Clearance',
      caption: '190 mm (7.5") under-bed clearance with 42 mm inset tapered solid timber legs and clean shadow reveal.',
      cameraSpec: '70mm Side Elevation · Soft Rim Light',
      srcByFinish: {
        light: '/renders/king-bed-profile-light.png',
        dark: '/renders/king-bed-profile-dark.png',
      },
    },
    {
      id: 'render-structure',
      angleKey: 'structure',
      title: 'Internal 14-Slat Deck & Center Spine Frame',
      caption: 'Exposed structural engineering: 14 solid hardwood slats, central longitudinal spine beam, and twin leveling legs.',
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
        detail: 'Kiln-stabilized to 8–10% moisture content for Indian & global seasonal climates',
      },
      {
        label: 'Surface Protection',
        value: 'Plant-based matte hardwax oil — water, tea & ring resistant',
        detail: 'Spot-repairable at home without stripping the entire frame',
      },
      {
        label: 'Headboard Cushions',
        value: 'Dual-density 40D high-resilience foam + quilted organic cotton batting',
        detail: 'Zippered removable covers secured to solid timber backrest slats via leather straps',
      },
      {
        label: 'Accent Hardware',
        value: 'CNC-milled solid brass tenon pins & recessed M8 threaded steel inserts',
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
        label: 'Mattress Recess Lip',
        value: '45 mm (1.8") perimeter capture depth',
        detail: 'Keeps mattress locked squarely in place while allowing effortless sheet tucking',
      },
      {
        label: 'Recommended Mattress',
        value: '8" to 12" thickness (200–305 mm); optimized for 10" (254 mm)',
        detail: 'Produces an ergonomic 22.0" (559 mm) knee-level sleeping height',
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
        value: 'Ships in 3 flat-packed protective cartons (fits all standard lifts & stairs)',
        detail: 'Box 1: Headboard · Box 2: Side/Foot Rails & Spine · Box 3: Roll-Slat Deck & Legs',
      },
      {
        label: 'Assembly Time',
        value: '18–25 minutes (2 people, single 5 mm hex key included)',
        detail: 'Numbered corner joinery ensures foolproof alignment',
      },
      {
        label: 'Net Frame Weight',
        value: '84 kg (Natural Ash) / 91 kg (Smoked Teak)',
        detail: 'Substantial solid-timber mass prevents bed shift during use',
      },
      {
        label: 'Structural Warranty',
        value: '10-Year Structural Joinery & Timber Warranty',
        detail: 'Includes complimentary 1-year hardwax oil care kit',
      },
    ],
  },
  commerce: {
    mode: 'brochure', // Disconnected checkout by design — ready to switch to 'instagram_shop' via Meta Graph API
    indicativePriceINR: 118000,
    indicativePriceUSD: 1420,
    leadTimeWeeks: '4–5 Weeks Made-to-Order',
    warrantyYears: 10,
    madeToOrderLocation: 'Crafted in India · Small-Batch Atelier',
    instagramHandle: '@jatayu.furn',
    metaCatalogReady: true,
  },
};
