/**
 * VMC Machining Time Calculator - Express Backend
 * Handles calculation API with validated engineering formulas
 */

const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ─── Material Database ──────────────────────────────────────────────────────
const MATERIALS = {
  aluminum:   { name: 'Aluminum 6061',         cuttingSpeed: 200, feedPerTooth: 0.08 },
  brass:      { name: 'Brass',                 cuttingSpeed: 150, feedPerTooth: 0.07 },
  mild_steel: { name: 'Mild Steel',            cuttingSpeed: 80,  feedPerTooth: 0.05 },
  stainless:  { name: 'Stainless Steel SS304', cuttingSpeed: 40,  feedPerTooth: 0.03 },
  cast_iron:  { name: 'Cast Iron',             cuttingSpeed: 60,  feedPerTooth: 0.04 },
  titanium:   { name: 'Titanium Ti6Al4V',      cuttingSpeed: 30,  feedPerTooth: 0.025 },
  copper:     { name: 'Copper',                cuttingSpeed: 170, feedPerTooth: 0.07 },
  plastics:   { name: 'Plastics / Nylon',      cuttingSpeed: 300, feedPerTooth: 0.12 },
};

// ─── Core Formulas ──────────────────────────────────────────────────────────

/**
 * RPM = (1000 × Vc) / (π × D)
 */
function calcRPM(cuttingSpeed, toolDiameter) {
  return (1000 * cuttingSpeed) / (Math.PI * toolDiameter);
}

/**
 * Feed Rate Vf = fz × z × n
 */
function calcFeedRate(feedPerTooth, numTeeth, rpm) {
  return feedPerTooth * numTeeth * rpm;
}

/**
 * Machining Time Tc = L / Vf  (in minutes)
 */
function calcTimePerPass(length, feedRate) {
  if (feedRate <= 0) return 0;
  return length / feedRate;
}

/**
 * Material Removal Rate (cm³/min): MRR = ae × ap × Vf / 1000
 */
function calcMRR(stepoverMm, depthPerPass, feedRate) {
  return (stepoverMm * depthPerPass * feedRate) / 1000;
}

// ─── Operation-Specific Calculation Logic ──────────────────────────────────
function calculateOperation(op, p) {
  const rpm      = calcRPM(p.cuttingSpeed, p.toolDiameter);
  const feedRate = calcFeedRate(p.feedPerTooth, p.numTeeth, rpm);

  const effectiveLength = (p.lengthOfCut || 0) + (p.approach || 5) + (p.retract || 5);
  const stepoverMm      = ((p.stepover || 75) / 100) * p.toolDiameter;

  let axialPasses  = 1;
  let radialPasses = 1;
  let cutLength    = effectiveLength;

  switch (op) {
    case 'facing':
      axialPasses  = Math.ceil(p.depth / p.maxDepthPerPass);
      radialPasses = Math.ceil(p.width / stepoverMm);
      break;
    case 'pocket':
      axialPasses  = Math.ceil(p.depth / p.maxDepthPerPass);
      radialPasses = Math.ceil(p.width / stepoverMm);
      break;
    case 'slot':
      axialPasses  = Math.ceil(p.depth / p.maxDepthPerPass);
      radialPasses = 1;
      break;
    case 'drilling':
      axialPasses    = 1;
      radialPasses   = 1;
      cutLength      = p.depth + (p.approach || 3);
      break;
    case 'contouring':
      axialPasses  = Math.ceil(p.depth / p.maxDepthPerPass);
      radialPasses = 1;
      break;
  }

  const timePerPass    = calcTimePerPass(cutLength, feedRate) / 60;
  const totalPasses    = axialPasses * radialPasses;
  const cuttingTime    = timePerPass * totalPasses;
  const idleTime       = ((p.idleTime || 5) + (p.toolChangeTime || 15)) / 60;
  const totalTime      = cuttingTime + idleTime;
  const mrr            = calcMRR(stepoverMm, p.maxDepthPerPass || p.depth, feedRate);

  return {
    rpm:             +rpm.toFixed(1),
    feedRate:        +feedRate.toFixed(2),
    effectiveLength: +cutLength.toFixed(2),
    axialPasses,
    radialPasses,
    totalPasses,
    timePerPass:     +timePerPass.toFixed(4),
    cuttingTime:     +cuttingTime.toFixed(4),
    idleTime:        +idleTime.toFixed(4),
    totalTime:       +totalTime.toFixed(4),
    mrr:             +mrr.toFixed(2),
    efficiency:      totalTime > 0 ? +((cuttingTime / totalTime) * 100).toFixed(1) : 0,
  };
}

// ─── Validation ─────────────────────────────────────────────────────────────
function validateInput(body) {
  const required = ['operation', 'toolDiameter', 'numTeeth', 'cuttingSpeed', 'feedPerTooth'];
  for (const f of required) {
    if (body[f] === undefined || body[f] === null || body[f] === '')
      return `Missing required field: ${f}`;
  }
  if (body.toolDiameter <= 0) return 'toolDiameter must be > 0';
  if (body.numTeeth < 1)      return 'numTeeth must be >= 1';
  if (body.cuttingSpeed <= 0) return 'cuttingSpeed must be > 0';
  if (body.feedPerTooth <= 0) return 'feedPerTooth must be > 0';
  return null;
}

// ─── Routes ─────────────────────────────────────────────────────────────────
app.get('/api/materials', (req, res) => {
  res.json({ success: true, data: MATERIALS });
});

app.post('/api/calculate', (req, res) => {
  const err = validateInput(req.body);
  if (err) return res.status(400).json({ success: false, error: err });

  const { operation, ...params } = req.body;
  const VALID_OPS = ['facing', 'pocket', 'slot', 'drilling', 'contouring'];
  if (!VALID_OPS.includes(operation))
    return res.status(400).json({ success: false, error: `Invalid operation: ${operation}` });

  const results = calculateOperation(operation, params);
  res.json({ success: true, operation, inputs: params, results });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`VMC Calculator API running on http://localhost:${PORT}`);
});

module.exports = app;
