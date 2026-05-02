/**
 * VMC Machining Time Calculator - Calculation Engine
 * All core machining formulas with multi-pass and stepover logic
 */

/**
 * Calculate spindle RPM
 * Formula: RPM = (1000 × Vc) / (π × D)
 */
export function calcRPM(cuttingSpeed, toolDiameter) {
  if (toolDiameter <= 0) return 0;
  return (1000 * cuttingSpeed) / (Math.PI * toolDiameter);
}

/**
 * Calculate table feed rate (mm/min)
 * Formula: Vf = fz × z × n
 */
export function calcFeedRate(feedPerTooth, numTeeth, rpm) {
  return feedPerTooth * numTeeth * rpm;
}

/**
 * Calculate time for a single pass (minutes)
 * Formula: Tc = L_eff / Vf
 */
export function calcTimePerPass(effectiveLength, feedRate) {
  if (feedRate <= 0) return 0;
  return effectiveLength / feedRate;
}

/**
 * Calculate Material Removal Rate (cm³/min)
 * MRR = ae × ap × Vf / 1000
 */
export function calcMRR(stepoverMm, depthPerPass, feedRate) {
  return (stepoverMm * depthPerPass * feedRate) / 1000;
}

/**
 * Main calculation function - handles all operations
 */
export function calculateMachiningTime(operation, params) {
  const {
    toolDiameter, numTeeth, cuttingSpeed, feedPerTooth,
    lengthOfCut = 0, width = 0, depth = 10,
    maxDepthPerPass = 5, stepover = 75,
    approach = 5, retract = 5,
    idleTime = 5, toolChangeTime = 15,
  } = params;

  const rpm        = calcRPM(cuttingSpeed, toolDiameter);
  const feedRate   = calcFeedRate(feedPerTooth, numTeeth, rpm);
  const stepoverMm = (stepover / 100) * toolDiameter;

  let effectiveLength = lengthOfCut + approach + retract;
  let axialPasses  = 1;
  let radialPasses = 1;

  switch (operation) {
    case 'facing':
      axialPasses  = Math.ceil(depth / maxDepthPerPass);
      radialPasses = Math.ceil(width / stepoverMm);
      break;
    case 'pocket':
      axialPasses  = Math.ceil(depth / maxDepthPerPass);
      radialPasses = Math.ceil(width / stepoverMm);
      break;
    case 'slot':
      axialPasses  = Math.ceil(depth / maxDepthPerPass);
      radialPasses = 1;
      break;
    case 'drilling':
      axialPasses    = 1;
      radialPasses   = 1;
      effectiveLength = depth + approach;
      break;
    case 'contouring':
      axialPasses  = Math.ceil(depth / maxDepthPerPass);
      radialPasses = 1;
      break;
    default:
      break;
  }

  const totalPasses       = axialPasses * radialPasses;
  const timePerPassMin    = calcTimePerPass(effectiveLength, feedRate);
  const totalCuttingMin   = timePerPassMin * totalPasses;
  const totalIdleMin      = (idleTime + toolChangeTime) / 60;
  const totalMin          = totalCuttingMin + totalIdleMin;

  const ap  = operation === 'drilling' ? toolDiameter / 2 : maxDepthPerPass;
  const ae  = operation === 'slot' ? toolDiameter : stepoverMm;
  const mrr = calcMRR(ae, ap, feedRate);

  return {
    rpm:             +rpm.toFixed(1),
    feedRate:        +feedRate.toFixed(2),
    effectiveLength: +effectiveLength.toFixed(2),
    stepoverMm:      +stepoverMm.toFixed(2),
    axialPasses,
    radialPasses,
    totalPasses,
    timePerPassMin:  +timePerPassMin.toFixed(4),
    totalCuttingMin: +totalCuttingMin.toFixed(4),
    totalIdleMin:    +totalIdleMin.toFixed(4),
    totalMin:        +totalMin.toFixed(4),
    mrr:             +mrr.toFixed(2),
    efficiency:      totalMin > 0 ? +((totalCuttingMin / totalMin) * 100).toFixed(1) : 0,
  };
}

/**
 * Format time into human-readable string
 */
export function formatTime(minutes) {
  if (minutes < 1 / 60) return (minutes * 3600).toFixed(1) + ' sec';
  if (minutes < 1)      return (minutes * 60).toFixed(1) + ' sec';
  if (minutes < 60)     return minutes.toFixed(2) + ' min';
  return (minutes / 60).toFixed(3) + ' hr';
}
