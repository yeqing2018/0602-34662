import type { CarConfig, PitStepType, PitWorkflowConfig, PitStep, PitCrewRole, CarType } from '@/types/game';

const F1_REQUIRED_STEPS: PitStepType[] = [
  'car-stopped',
  'front-jack-up',
  'rear-jack-up',
  'wheel-loosen-fl',
  'wheel-loosen-fr',
  'wheel-loosen-rl',
  'wheel-loosen-rr',
  'old-tire-off-fl',
  'old-tire-off-fr',
  'old-tire-off-rl',
  'old-tire-off-rr',
  'new-tire-on-fl',
  'new-tire-on-fr',
  'new-tire-on-rl',
  'new-tire-on-rr',
  'wheel-tighten-fl',
  'wheel-tighten-fr',
  'wheel-tighten-rl',
  'wheel-tighten-rr',
  'front-jack-down',
  'rear-jack-down',
  'fueling',
  'front-wing-adjust',
  'car-ready'
];

const ENDURANCE_REQUIRED_STEPS: PitStepType[] = [
  'car-stopped',
  'front-jack-up',
  'rear-jack-up',
  'wheel-loosen-fl',
  'wheel-loosen-fr',
  'wheel-loosen-rl',
  'wheel-loosen-rr',
  'old-tire-off-fl',
  'old-tire-off-fr',
  'old-tire-off-rl',
  'old-tire-off-rr',
  'new-tire-on-fl',
  'new-tire-on-fr',
  'new-tire-on-rl',
  'new-tire-on-rr',
  'wheel-tighten-fl',
  'wheel-tighten-fr',
  'wheel-tighten-rl',
  'wheel-tighten-rr',
  'front-jack-down',
  'rear-jack-down',
  'fueling',
  'front-wing-adjust',
  'rear-wing-adjust',
  'car-ready'
];

const NASCAR_REQUIRED_STEPS: PitStepType[] = [
  'car-stopped',
  'front-jack-up',
  'rear-jack-up',
  'wheel-loosen-fl',
  'wheel-loosen-fr',
  'wheel-loosen-rl',
  'wheel-loosen-rr',
  'old-tire-off-fl',
  'old-tire-off-fr',
  'old-tire-off-rl',
  'old-tire-off-rr',
  'new-tire-on-fl',
  'new-tire-on-fr',
  'new-tire-on-rl',
  'new-tire-on-rr',
  'wheel-tighten-fl',
  'wheel-tighten-fr',
  'wheel-tighten-rl',
  'wheel-tighten-rr',
  'front-jack-down',
  'rear-jack-down',
  'fueling',
  'car-ready'
];

export const CAR_CONFIGS: Record<CarType, CarConfig> = {
  f1: {
    type: 'f1',
    name: 'F1 方程式赛车',
    description: '一级方程式赛车，最快的维修站操作，需要极高的精准度。典型进站时间2-3秒。',
    tireCount: 4,
    hasFrontWing: true,
    hasRearWing: false,
    fuelCapacity: 110,
    basePitTime: 2.5,
    requiredSteps: F1_REQUIRED_STEPS,
    difficulty: 'hard',
    icon: '🏎️'
  },
  endurance: {
    type: 'endurance',
    name: '耐力赛赛车',
    description: '勒芒24小时耐力赛赛车，需要更换前后翼，加油量更大。典型进站时间30-60秒。',
    tireCount: 4,
    hasFrontWing: true,
    hasRearWing: true,
    fuelCapacity: 75,
    basePitTime: 40,
    requiredSteps: ENDURANCE_REQUIRED_STEPS,
    difficulty: 'medium',
    icon: '🚗'
  },
  nascar: {
    type: 'nascar',
    name: '纳斯卡赛车',
    description: '美国纳斯卡赛车，5个轮胎（含备用），加油时间长。典型进站时间12-15秒。',
    tireCount: 5,
    hasFrontWing: false,
    hasRearWing: false,
    fuelCapacity: 68,
    basePitTime: 13,
    requiredSteps: NASCAR_REQUIRED_STEPS,
    difficulty: 'easy',
    icon: '🚙'
  }
};

const STEP_ROLE_MAP: Record<PitStepType, PitCrewRole> = {
  'car-stopped': 'team-manager',
  'front-jack-up': 'front-jack',
  'front-jack-down': 'front-jack',
  'rear-jack-up': 'rear-jack',
  'rear-jack-down': 'rear-jack',
  'wheel-loosen-fl': 'wheel-gun-fl',
  'wheel-loosen-fr': 'wheel-gun-fr',
  'wheel-loosen-rl': 'wheel-gun-rl',
  'wheel-loosen-rr': 'wheel-gun-rr',
  'wheel-tighten-fl': 'wheel-gun-fl',
  'wheel-tighten-fr': 'wheel-gun-fr',
  'wheel-tighten-rl': 'wheel-gun-rl',
  'wheel-tighten-rr': 'wheel-gun-rr',
  'old-tire-off-fl': 'tire-carrier-fl',
  'old-tire-off-fr': 'tire-carrier-fr',
  'old-tire-off-rl': 'tire-carrier-rl',
  'old-tire-off-rr': 'tire-carrier-rr',
  'new-tire-on-fl': 'tire-carrier-fl',
  'new-tire-on-fr': 'tire-carrier-fr',
  'new-tire-on-rl': 'tire-carrier-rl',
  'new-tire-on-rr': 'tire-carrier-rr',
  'fueling': 'fueler',
  'front-wing-adjust': 'front-wing',
  'rear-wing-adjust': 'rear-wing',
  'car-ready': 'team-manager'
};

const STEP_DEPENDENCIES: Partial<Record<PitStepType, PitStepType[]>> = {
  'car-stopped': [],
  'front-jack-up': ['car-stopped'],
  'rear-jack-up': ['car-stopped'],
  'wheel-loosen-fl': ['front-jack-up', 'rear-jack-up'],
  'wheel-loosen-fr': ['front-jack-up', 'rear-jack-up'],
  'wheel-loosen-rl': ['front-jack-up', 'rear-jack-up'],
  'wheel-loosen-rr': ['front-jack-up', 'rear-jack-up'],
  'old-tire-off-fl': ['wheel-loosen-fl'],
  'old-tire-off-fr': ['wheel-loosen-fr'],
  'old-tire-off-rl': ['wheel-loosen-rl'],
  'old-tire-off-rr': ['wheel-loosen-rr'],
  'new-tire-on-fl': ['old-tire-off-fl'],
  'new-tire-on-fr': ['old-tire-off-fr'],
  'new-tire-on-rl': ['old-tire-off-rl'],
  'new-tire-on-rr': ['old-tire-off-rr'],
  'wheel-tighten-fl': ['new-tire-on-fl'],
  'wheel-tighten-fr': ['new-tire-on-fr'],
  'wheel-tighten-rl': ['new-tire-on-rl'],
  'wheel-tighten-rr': ['new-tire-on-rr'],
  'front-jack-down': ['wheel-tighten-fl', 'wheel-tighten-fr'],
  'rear-jack-down': ['wheel-tighten-rl', 'wheel-tighten-rr'],
  'fueling': ['car-stopped'],
  'front-wing-adjust': ['car-stopped'],
  'rear-wing-adjust': ['car-stopped'],
  'car-ready': ['front-jack-down', 'rear-jack-down', 'fueling']
};

const STEP_TIMES: Partial<Record<PitStepType, { perfect: number; good: number; max: number }>> = {
  'car-stopped': { perfect: 0.1, good: 0.2, max: 0.5 },
  'front-jack-up': { perfect: 0.2, good: 0.3, max: 0.6 },
  'front-jack-down': { perfect: 0.2, good: 0.3, max: 0.6 },
  'rear-jack-up': { perfect: 0.2, good: 0.3, max: 0.6 },
  'rear-jack-down': { perfect: 0.2, good: 0.3, max: 0.6 },
  'wheel-loosen-fl': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-loosen-fr': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-loosen-rl': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-loosen-rr': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-tighten-fl': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-tighten-fr': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-tighten-rl': { perfect: 0.15, good: 0.25, max: 0.5 },
  'wheel-tighten-rr': { perfect: 0.15, good: 0.25, max: 0.5 },
  'old-tire-off-fl': { perfect: 0.2, good: 0.3, max: 0.6 },
  'old-tire-off-fr': { perfect: 0.2, good: 0.3, max: 0.6 },
  'old-tire-off-rl': { perfect: 0.2, good: 0.3, max: 0.6 },
  'old-tire-off-rr': { perfect: 0.2, good: 0.3, max: 0.6 },
  'new-tire-on-fl': { perfect: 0.2, good: 0.3, max: 0.6 },
  'new-tire-on-fr': { perfect: 0.2, good: 0.3, max: 0.6 },
  'new-tire-on-rl': { perfect: 0.2, good: 0.3, max: 0.6 },
  'new-tire-on-rr': { perfect: 0.2, good: 0.3, max: 0.6 },
  'fueling': { perfect: 8, good: 12, max: 20 },
  'front-wing-adjust': { perfect: 0.5, good: 0.8, max: 1.5 },
  'rear-wing-adjust': { perfect: 0.5, good: 0.8, max: 1.5 },
  'car-ready': { perfect: 0.1, good: 0.2, max: 0.5 }
};

export function createPitWorkflow(carType: CarType): PitWorkflowConfig {
  const config = CAR_CONFIGS[carType];
  const steps: PitStep[] = [];

  config.requiredSteps.forEach((stepType, index) => {
    const role = STEP_ROLE_MAP[stepType];
    const dependencies = STEP_DEPENDENCIES[stepType] || [];
    const times = STEP_TIMES[stepType] || { perfect: 0.3, good: 0.5, max: 1.0 };

    steps.push({
      id: `step-${index}-${stepType}`,
      type: stepType,
      role,
      status: 'pending',
      order: index,
      dependsOn: dependencies.map(dep => {
        const depIndex = config.requiredSteps.indexOf(dep);
        return `step-${depIndex}-${dep}`;
      }),
      quality: null,
      time: 0,
      maxTime: times.max,
      perfectZone: { start: 45, end: 55 },
      goodZone: { start: 35, end: 65 },
      indicatorPosition: 0,
      attempts: 0
    });
  });

  const parallelGroups: string[][] = [
    ['front-jack-up', 'rear-jack-up'],
    ['wheel-loosen-fl', 'wheel-loosen-fr', 'wheel-loosen-rl', 'wheel-loosen-rr'],
    ['old-tire-off-fl', 'old-tire-off-fr', 'old-tire-off-rl', 'old-tire-off-rr'],
    ['new-tire-on-fl', 'new-tire-on-fr', 'new-tire-on-rl', 'new-tire-on-rr'],
    ['wheel-tighten-fl', 'wheel-tighten-fr', 'wheel-tighten-rl', 'wheel-tighten-rr'],
    ['front-jack-down', 'rear-jack-down']
  ];

  return {
    carType,
    steps,
    parallelGroups
  };
}

export function getStepsByRole(steps: PitStep[], role: PitCrewRole): PitStep[] {
  return steps.filter(step => step.role === role);
}

export function getRoleName(role: PitCrewRole): string {
  const names: Record<PitCrewRole, string> = {
    'front-jack': '前千斤顶',
    'rear-jack': '后千斤顶',
    'wheel-gun-fl': '气动扳手-前左',
    'wheel-gun-fr': '气动扳手-前右',
    'wheel-gun-rl': '气动扳手-后左',
    'wheel-gun-rr': '气动扳手-后右',
    'tire-carrier-fl': '轮胎搬运-前左',
    'tire-carrier-fr': '轮胎搬运-前右',
    'tire-carrier-rl': '轮胎搬运-后左',
    'tire-carrier-rr': '轮胎搬运-后右',
    'fueler': '加油员',
    'front-wing': '前翼调整',
    'rear-wing': '后翼调整',
    'team-manager': '团队经理'
  };
  return names[role] || role;
}

export function getStepName(stepType: PitStepType): string {
  const names: Record<PitStepType, string> = {
    'car-stopped': '赛车停稳',
    'front-jack-up': '前千斤顶升起',
    'front-jack-down': '前千斤顶降下',
    'rear-jack-up': '后千斤顶升起',
    'rear-jack-down': '后千斤顶降下',
    'wheel-loosen-fl': '松螺母-前左',
    'wheel-loosen-fr': '松螺母-前右',
    'wheel-loosen-rl': '松螺母-后左',
    'wheel-loosen-rr': '松螺母-后右',
    'wheel-tighten-fl': '紧螺母-前左',
    'wheel-tighten-fr': '紧螺母-前右',
    'wheel-tighten-rl': '紧螺母-后左',
    'wheel-tighten-rr': '紧螺母-后右',
    'old-tire-off-fl': '拆旧胎-前左',
    'old-tire-off-fr': '拆旧胎-前右',
    'old-tire-off-rl': '拆旧胎-后左',
    'old-tire-off-rr': '拆旧胎-后右',
    'new-tire-on-fl': '装新胎-前左',
    'new-tire-on-fr': '装新胎-前右',
    'new-tire-on-rl': '装新胎-后左',
    'new-tire-on-rr': '装新胎-后右',
    'fueling': '加油',
    'front-wing-adjust': '前翼调整',
    'rear-wing-adjust': '后翼调整',
    'car-ready': '赛车放行'
  };
  return names[stepType] || stepType;
}

export function getTireCompoundName(compound: string): string {
  const names: Record<string, string> = {
    'hard': '硬胎',
    'medium': '中性胎',
    'soft': '软胎',
    'intermediate': '半雨胎',
    'wet': '全雨胎'
  };
  return names[compound] || compound;
}

export function getTireCompoundColor(compound: string): string {
  const colors: Record<string, string> = {
    'hard': 'text-white',
    'medium': 'text-yellow-400',
    'soft': 'text-red-400',
    'intermediate': 'text-green-400',
    'wet': 'text-blue-400'
  };
  return colors[compound] || 'text-slate-400';
}
