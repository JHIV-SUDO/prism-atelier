# PA-013 · Real-to-Sim-to-Real 数字孪生与并行仿真策略迁移双环架构

- **重点方向**：具身智能

具身智能 Real2Sim2Real 双域双环架构：左侧真机采集与部署、中部上下双向桥接（3DGS+系统辨识 vs 域随机化+策略蒸馏）、右侧 GPU 4096 并行仿真集群形成持续自进化闭环。

## 模块清单
- **实虚闭环数字孪生标题** (`header`): Real-to-Sim-to-Real 双向跨域具身进化架构
- **物理真实世界域** (`real_world`): 少量真机遥操采集、力觉标定与策略真机部署
- **双向实虚跨域对齐桥接** (`bridge`): 上行 Real-to-Sim 物理辨识；下行 Sim-to-Real 策略蒸馏
- **GPU 并行仿真数字孪生集群** (`sim_world`): Isaac / MuJoCo 4096 环境并行探索与课程强化学习
- **实虚双向迭代箭头** (`arrows`): 上桥 Real -> Sim 校准与下桥 Sim -> Real 部署
