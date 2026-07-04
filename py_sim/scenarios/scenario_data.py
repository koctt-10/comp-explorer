"""
Educational scenarios for the CPU Atlas simulation engine.
Each scenario defines a set of instructions and educational content.
"""
from core.types import (
    Scenario, ScenarioType, SimulationMode, Instruction, InstructionType
)


# === Instruction Sets ===

ADDITION_INSTRUCTIONS = [
    Instruction(0x1000, "LW", "x1, 0(x0)", InstructionType.LOAD, 1, 0x2000),
    Instruction(0x1004, "LW", "x2, 4(x0)", InstructionType.LOAD, 1, 0x2004),
    Instruction(0x1008, "ADD", "x3, x1, x2", InstructionType.ALU, 1),
    Instruction(0x100C, "SW", "x3, 8(x0)", InstructionType.STORE, 1, 0x2008),
    Instruction(0x1010, "NOP", "", InstructionType.NOP, 1),
]

MATRIX_INSTRUCTIONS = [
    Instruction(0x2000, "LW", "x1, A[i][j]", InstructionType.LOAD, 1, 0x3000),
    Instruction(0x2004, "LW", "x2, B[j][k]", InstructionType.LOAD, 1, 0x3100),
    Instruction(0x2008, "MUL", "x3, x1, x2", InstructionType.ALU, 3),
    Instruction(0x200C, "ADD", "x4, x4, x3", InstructionType.ALU, 1),
    Instruction(0x2010, "ADDI", "x5, x5, 4", InstructionType.ALU, 1),
    Instruction(0x2014, "BNE", "x5, x6, loop", InstructionType.BRANCH, 1, 0x2000),
    Instruction(0x2018, "SW", "x4, C[i][k]", InstructionType.STORE, 1, 0x3200),
    Instruction(0x201C, "NOP", "", InstructionType.NOP, 1),
]

CACHE_MISS_INSTRUCTIONS = [
    Instruction(0x3000, "LW", "x1, arr[0]", InstructionType.LOAD, 1, 0x4000),
    Instruction(0x3004, "LW", "x2, arr[256]", InstructionType.LOAD, 1, 0x5000),
    Instruction(0x3008, "LW", "x3, arr[512]", InstructionType.LOAD, 1, 0x6000),
    Instruction(0x300C, "ADD", "x4, x1, x2", InstructionType.ALU, 1),
    Instruction(0x3010, "ADD", "x4, x4, x3", InstructionType.ALU, 1),
    Instruction(0x3014, "SW", "x4, result", InstructionType.STORE, 1, 0x7000),
]

BRANCH_INSTRUCTIONS = [
    Instruction(0x4000, "ADDI", "x1, x0, 10", InstructionType.ALU, 1),
    Instruction(0x4004, "BEQ", "x1, x0, end", InstructionType.BRANCH, 1, 0x4020),
    Instruction(0x4008, "ADDI", "x1, x1, -1", InstructionType.ALU, 1),
    Instruction(0x400C, "MUL", "x2, x2, x1", InstructionType.ALU, 3),
    Instruction(0x4010, "BNE", "x1, x0, loop", InstructionType.BRANCH, 1, 0x4004),
    Instruction(0x4014, "SW", "x2, result", InstructionType.STORE, 1, 0x5000),
    Instruction(0x4018, "NOP", "", InstructionType.NOP, 1),
]

IDLE_INSTRUCTIONS = [
    Instruction(0x0, "NOP", "", InstructionType.NOP, 1),
]


# === Scenario Definitions ===

SCENARIOS = {
    "idle": Scenario(
        id=ScenarioType.IDLE,
        name="Ожидание",
        description="Процессор в режиме ожидания",
        difficulty=SimulationMode.BEGINNER,
        instructions=IDLE_INSTRUCTIONS,
        expected_duration_ticks=100,
        educational_points=[],
    ),
    "sort_array": Scenario(
        id=ScenarioType.SORT_ARRAY,
        name="Сложение чисел",
        description="Загрузка операндов, сложение, сохранение результата",
        difficulty=SimulationMode.BEGINNER,
        instructions=ADDITION_INSTRUCTIONS,
        expected_duration_ticks=50,
        educational_points=[
            "Каждая инструкция проходит 5 стадий конвейера",
            "LOAD может вызвать задержку при промахе кэша",
            "Зависимость данных RAW: ADD ждёт результат LW",
        ],
    ),
    "matrix_multiply": Scenario(
        id=ScenarioType.MATRIX_MULTIPLY,
        name="Умножение матриц",
        description="Классическая O(n³) операция, демонстрирующая работу с памятью",
        difficulty=SimulationMode.INTERMEDIATE,
        instructions=MATRIX_INSTRUCTIONS,
        expected_duration_ticks=200,
        educational_points=[
            "Умножение матриц — ключевой алгоритм в ML/Graphics",
            "Порядок обхода памяти критичен для кэша",
            "Cache-friendly доступ ускоряет в 10–100 раз",
        ],
    ),
    "cache_miss_demo": Scenario(
        id=ScenarioType.CACHE_MISS_DEMO,
        name="Эпидемия промахов кэша",
        description="Случайный доступ к большому массиву",
        difficulty=SimulationMode.INTERMEDIATE,
        instructions=CACHE_MISS_INSTRUCTIONS,
        expected_duration_ticks=150,
        educational_points=[
            "Промах L1 стоит ~4 цикла → L2",
            "Промах L2 стоит ~12 циклов → L3",
            "Промах L3 стоит ~200 циклов → RAM",
            "Pointer chasing — худший паттерн доступа",
        ],
    ),
    "branch_prediction": Scenario(
        id=ScenarioType.BRANCH_PREDICTION,
        name="Предсказание переходов",
        description="Цикл с условным переходом и факториал",
        difficulty=SimulationMode.INTERMEDIATE,
        instructions=BRANCH_INSTRUCTIONS,
        expected_duration_ticks=120,
        educational_points=[
            "Ошибка предсказания = сброс конвейера (~15 циклов)",
            "Branch predictor запоминает историю переходов",
            "Предсказуемые паттерны → 95%+ точность",
        ],
    ),
    "ray_trace_fragment": Scenario(
        id=ScenarioType.RAY_TRACE_FRAGMENT,
        name="Трассировка лучей (GPU)",
        description="Фрагментный шейдер с расчётом освещения",
        difficulty=SimulationMode.ADVANCED,
        instructions=MATRIX_INSTRUCTIONS,
        expected_duration_ticks=300,
        educational_points=[
            "GPU запускает тысячи потоков параллельно",
            "Warp divergence снижает эффективность",
            "Доступ к текстурам — главный bottleneck",
        ],
    ),
    "memory_bandwidth": Scenario(
        id=ScenarioType.MEMORY_BANDWIDTH,
        name="Тест памяти",
        description="Измерение пропускной способности DDR5",
        difficulty=SimulationMode.BEGINNER,
        instructions=ADDITION_INSTRUCTIONS,
        expected_duration_ticks=80,
        educational_points=[
            "DDR5-6000 даёт ~96 GB/s пропускной способности",
            "Латентность RAM: 60–80 нс независимо от скорости",
            "Больше каналов памяти = больше пропускная способность",
        ],
    ),
}


def get_scenario(scenario_id: str) -> Scenario:
    """Get a scenario by its string ID."""
    return SCENARIOS.get(scenario_id, SCENARIOS["idle"])