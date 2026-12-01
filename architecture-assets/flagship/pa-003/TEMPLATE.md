# PA-003 · 大模型 PD 分离推理引擎与异构 GPU 分页显存调度架构

- **重点方向**：计算机

计算机系统顶会（OSDI / SOSP / ASPLOS）扁平学术风重制：三层清冽架构呈现 SLO 全局路由、Prefill/Decode 算力解耦、RDMA 零拷贝 KV 迁移与 PagedAttention 显存分页块网格。

## 模块清单
- **系统架构标题栏** (`header`): 大模型 PD 分离推理与异构 GPU 显存分页调度
- **全局控制面与 SLO 路由调度器** (`router`): 请求准入、前缀命中预测与 TTFT/TPOT 目标拆解
- **计算密集型 Prefill GPU 实例池** (`prefill`): 长上下文 Chunked Prefill 并行计算与 KV 生成
- **高速零拷贝 KV 迁移通道** (`rdma`): NVLink / RDMA GPUDirect 层间异步流水传输
- **带宽密集型 Decode GPU 实例池** (`decode`): Continuous Batching、投机解码与流式 Token 输出
- **三级分层显存与持久化缓存体系** (`memory`): HBM3E -> Host DRAM -> NVMe SSD 异步换入换出
