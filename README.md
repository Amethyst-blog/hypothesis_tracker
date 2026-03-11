# Hypothesis Tracker

[English](#english) | [中文](#中文)

---

<a name="english"></a>
## English

**Hypothesis Tracker** is a visual hypothesis tracking system with bi-directional linking between phenomena and hypotheses, featuring a whiteboard interface and timeline view. It is designed to help researchers, scientists, and engineers visually organize their thoughts, experiments, literature, and conclusions.

### Features

- **Visual Node Graph**: Create, connect, and organize nodes on an infinite canvas.
- **Multiple Node Types**: Support for Materials, Phenomena, Hypotheses, Variables, Mechanisms, Reasons, and Literature.
- **Bi-directional Linking**: Connect nodes to show relationships (e.g., "Caused By / Inputs" and "Leads To / Discoveries").
- **Task Management**: Built-in To-Do lists for individual nodes that can be synced to a global project To-Do list.
- **Auto Layout**: Automatically arrange nodes using a directed acyclic graph (DAG) layout engine.
- **Grouping**: Group hypotheses by their underlying mechanisms.
- **Timeline View**: View the history and chronological progression of your research.
- **Export**: Export your entire project to JSON for backup or Markdown for documentation.
- **Batch Selection**: Use the Box Selection tool to select and move multiple cards at once.
- **Customizable Display**: Toggle the visibility of specific node attributes directly from the settings panel.

### Node Types

- **🧪 Material**: Track physical materials, quantities, and specifications.
- **👁️ Phenomenon**: Record observations, sources, and experimental results.
- **💡 Hypothesis**: Formulate hypotheses, define targets, track verification status (Pending, In Progress, Success, Failure), and draw conclusions.
- **📐 Variable**: Define variables and decompose them into sub-variables.
- **⚙️ Mechanism**: Describe the underlying mechanisms connecting phenomena and hypotheses.
- **🔄 Reason**: Document context switches, current activities, jump reasons, and alerts.
- **📚 Literature**: Cite papers, authors, publication years, and extract key insights.

### Usage

1. **Add Nodes**: Click the `+` button in the toolbar to add a new node to the canvas.
2. **Connect Nodes**: Drag from the bottom handle of one node to the top handle of another to create a relationship.
3. **Edit Details**: Click on any node to open the Details Panel, where you can edit its label, description, tasks, markdown notes, and type-specific attributes.
4. **Edit Edges**: Click on the connection lines (edges) to add context, such as current activity or jump reasons.
5. **Pan & Select**: Use the Hand tool to pan the canvas, or the Cursor tool to box-select and move multiple nodes.

---

<a name="中文"></a>
## 中文

**Hypothesis Tracker (假设追踪器)** 是一个可视化的假设追踪系统，支持现象与假设之间的双向链接，并提供白板界面和时间线视图。它旨在帮助研究人员、科学家和工程师以可视化的方式组织他们的想法、实验、文献和结论。

### 核心功能

- **可视化节点图**：在无限画布上创建、连接和组织节点。
- **多种节点类型**：支持材料 (Material)、现象 (Phenomenon)、假设 (Hypothesis)、变量 (Variable)、机制 (Mechanism)、原因 (Reason) 和文献 (Literature)。
- **双向链接**：连接节点以展示关系（例如“起因/输入”和“导致/发现”）。
- **任务管理**：节点内置待办事项 (To-Do) 列表，并可同步至全局项目待办列表。
- **自动布局**：使用有向无环图 (DAG) 布局引擎自动排列节点。
- **机制分组**：根据底层机制对假设进行分组。
- **时间线视图**：查看研究的历史记录和时间顺序进展。
- **导出功能**：将整个项目导出为 JSON 以进行备份，或导出为 Markdown 以生成文档。
- **批量选择**：使用框选工具一次性选择并移动多个卡片。
- **自定义显示**：直接从设置面板切换特定节点属性的可见性。

### 节点类型

- **🧪 材料 (Material)**：追踪物理材料、数量和规格。
- **👁️ 现象 (Phenomenon)**：记录观察结果、来源和实验结果。
- **💡 假设 (Hypothesis)**：提出假设，定义目标，追踪验证状态（待处理、进行中、成功、失败），并得出结论。
- **📐 变量 (Variable)**：定义变量并将其分解为子变量。
- **⚙️ 机制 (Mechanism)**：描述连接现象和假设的底层机制。
- **🔄 原因 (Reason)**：记录上下文切换、当前活动、跳转原因和警告。
- **📚 文献 (Literature)**：引用论文、作者、出版年份，并提取关键见解。

### 使用指南

1. **添加节点**：点击工具栏中的 `+` 按钮在画布上添加新节点。
2. **连接节点**：从一个节点的底部手柄拖动到另一个节点的顶部手柄以建立关系。
3. **编辑详情**：点击任何节点以打开详情面板，您可以在其中编辑其标签、描述、任务、Markdown 笔记以及特定于类型的属性。
4. **编辑连线**：点击连接线（边）以添加上下文，例如当前活动或跳转原因。
5. **平移与选择**：使用“手形”工具平移画布，或使用“指针”工具框选并移动多个节点。
