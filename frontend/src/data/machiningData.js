// Material Database - recommended cutting parameters per material
export const MATERIALS = {
  aluminum:   { name: 'Aluminum 6061',         cuttingSpeed: 200, feedPerTooth: 0.08,  color: '#6ba3d6' },
  brass:      { name: 'Brass',                 cuttingSpeed: 150, feedPerTooth: 0.07,  color: '#d4a832' },
  mild_steel: { name: 'Mild Steel',            cuttingSpeed: 80,  feedPerTooth: 0.05,  color: '#7a9bbf' },
  stainless:  { name: 'Stainless Steel SS304', cuttingSpeed: 40,  feedPerTooth: 0.03,  color: '#a0c4c4' },
  cast_iron:  { name: 'Cast Iron',             cuttingSpeed: 60,  feedPerTooth: 0.04,  color: '#8e8e8e' },
  titanium:   { name: 'Titanium Ti6Al4V',      cuttingSpeed: 30,  feedPerTooth: 0.025, color: '#9e7bb5' },
  copper:     { name: 'Copper',                cuttingSpeed: 170, feedPerTooth: 0.07,  color: '#b87333' },
  plastics:   { name: 'Plastics / Nylon',      cuttingSpeed: 300, feedPerTooth: 0.12,  color: '#5cb85c' },
};

// Operation definitions with required fields
export const OPERATIONS = [
  {
    id: 'facing',
    label: 'Facing',
    description: 'Face milling to create a flat surface',
    requiredFields: ['lengthOfCut', 'width', 'depth', 'maxDepthPerPass', 'stepover'],
  },
  {
    id: 'pocket',
    label: 'Pocket Milling',
    description: 'Pocket / cavity milling with stepover passes',
    requiredFields: ['lengthOfCut', 'width', 'depth', 'maxDepthPerPass', 'stepover'],
  },
  {
    id: 'slot',
    label: 'Slot Milling',
    description: 'Full-width slot or channel milling',
    requiredFields: ['lengthOfCut', 'depth', 'maxDepthPerPass'],
  },
  {
    id: 'drilling',
    label: 'Drilling',
    description: 'Drilling holes to specified depth',
    requiredFields: ['depth'],
  },
  {
    id: 'contouring',
    label: 'Contouring',
    description: 'Profile or contour milling along a path',
    requiredFields: ['lengthOfCut', 'depth', 'maxDepthPerPass'],
  },
];

// Default parameters
export const DEFAULT_PARAMS = {
  material: 'aluminum',
  toolDiameter: 20,
  numTeeth: 4,
  cuttingSpeed: 200,
  feedPerTooth: 0.08,
  lengthOfCut: 150,
  width: 100,
  depth: 10,
  maxDepthPerPass: 5,
  stepover: 75,
  approach: 5,
  retract: 5,
  idleTime: 5,
  toolChangeTime: 15,
};
