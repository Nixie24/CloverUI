# @clovernt/ui

QQNT `q-*` kit 组件的 Vue 3 复刻。

## 快速开始

```bash
pnpm install
pnpm build
```

```ts
import CloverNTUI from "@clovernt/ui";
import { createApp } from "vue";
import App from "./App.vue";
import "@clovernt/ui/components.css";

createApp(App).use(CloverNTUI).mount("#app");
```

按需引入：

```vue
<script setup lang="ts">
import { QButton } from "@clovernt/ui";
</script>

<template>
    <QButton />
</template>
```

## 目录结构

```text
CloverNT/ui
├── clover.json
├── package.json
├── src
│   ├── index.ts             库入口：导出全部组件，默认导出 install() 注册组件与 v-tooltips
│   ├── components
│   │   ├── Q*.vue           组件 SFC，样式写在各自的 <style scoped> 里
│   │   ├── index.ts         组件导出表
│   │   ├── icon-sizes.ts    QIcon 逻辑图标名到尺寸的映射
│   │   ├── context-menu.ts  QContextMenu 的注入 key、菜单 id 与事件 emitter
│   │   ├── dialog.ts        createDialog() 命令式对话框
│   │   └── tabs.ts          QTabs 的注入上下文与类型
│   ├── directives
│   │   └── tooltips.ts      v-tooltips 指令
│   └── plugin
│       ├── preview.ts       CloverNT 设置页注册入口（页面 id ui:preview）
│       ├── PreviewApp.vue   组件预览页面
│       └── preview.css      预览页布局样式，构建时以 ?inline 注入
│
├── scripts
│   └── package.ts           生成插件 zip，只收录 manifest 声明的运行时文件
├── dist
├── vite.config.ts           库构建
├── vite.config.plugin.ts    插件构建
├── tsconfig.json
├── tsconfig.build.json
└── eslint.config.ts
```

验证命令：`pnpm typecheck`、`pnpm lint`、`pnpm build`。

发布插件跑 `pnpm plugin:build`（等价于 `pnpm build` + `pnpm plugin:pack`），生成 `dist/CloverUI-<version>.zip`。已经构建过时可以只跑 `pnpm plugin:pack`。压缩包顶层是 `CloverUI/` 目录，直接解压到 CloverNT 的插件目录即可。

## 作为 CloverNT 插件

仓库根目录的 `clover.json` 把本库注册成 CloverNT 的 `js` 插件，插件页面是设置里的「组件库预览」。

- `clover.json` 的 `name`（`CloverUI`）必须与插件目录名一致，因此安装时目录要叫 `CloverUI`，例如 `plugins/CloverUI`；目录名是 `ui` 会被 `plugin name must match directory name` 跳过。
- `rendererEntry` 指向 `dist/renderer.js`：`pnpm build` 会先构建 ES 库，再用 `vite.config.plugin.ts` 产出把 Vue 打包进去的 IIFE。
- 预览页 id 为 `ui:preview`，`placement: "panel"`，通过 `window.clovernt.ui.registerSettingsPage` 注册。
- `@clovernt/sdk` 是 devDependency（GitHub `dev` 分支）：`pnpm add -D "git+ssh://git@github.com/CloverNT/clovernt-sdk.git#dev"`。SDK 以 ESM 发布，Vite 打包时按实际用到的导出做 tree-shake：只引入 `registerSettingsPage` 就不会带上 wire 编解码、事件和插件加载器，`dist/renderer.js` 约 141 kB（全量约 155 kB）。
- 预览样式把 `components.css` 与 `preview.css` 以 `?inline` 注入到设置页的 `<style>` 里，插件产物不依赖外部 CSS 文件。

```bash
pnpm build
```

## 参考实现

QQNT 前端。

## 样式

每个组件的样式都写在自己 SFC 的 `<style scoped>` 里，没有全局组件样式表。Vue 插件把 scoped 规则编译成带 `[data-v-*]` 的选择器，Vite 构建时统一抽到 `dist/components.css`：

```ts
import "@clovernt/ui/components.css";
```

颜色、圆角、阴影全部引用宿主 CSS 变量（`--text_primary`、`--brand_standard`、`--fill_standard_primary`、`--shadow_bg_middle_secondary` 等），本库不声明这些变量；脱离 QQNT 渲染进程时需要自行补齐。组件内部的布局变量（`--q-contextmenu-max-height`、`--contentHeight`、`--max-width`、`--bg-texture-*` 等）由组件在行内自行设置。

`@keyframes` 写在对应组件的 scoped 块里，Vue 会给动画名加哈希，不会和宿主同名动画冲突。

弹层类组件（`QContextMenu`、`QContextMenu` 的子菜单、`QFloatCard`、`QTooltips`、`QDialog`）依赖宿主提供的定位上下文与过渡定义，宿主样式缺失时需要自行补齐。

库是单入口构建：下游按需引入组件时 JS 能 tree-shake，但 CSS 仍是一个 `components.css`，需要整体引入。

## 已实现

| 组件                   | 说明                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QButton`              | `theme` / `size` / `loading` / `disabled` ，事件 `click` 、 `clickOnLoading`                                                                                                                                                                                                                                                                                                                  |
| `QSwitch`              | `v-model` ，事件 `change` 、 `click`                                                                                                                                                                                                                                                                                                                                                          |
| `QCheckbox`            | `v-model` ， `label` / `number` / `background` ，事件 `change` 、 `valueChange`                                                                                                                                                                                                                                                                                                               |
| `QRadio`               | `v-model` + `value` ， `label`                                                                                                                                                                                                                                                                                                                                                                |
| `QTag`                 | `color` ，默认 `orange`                                                                                                                                                                                                                                                                                                                                                                       |
| `QBadge`               | `count` / `text` / `isDot` / `showZero` / `prefix` / `suffix` / `countLimit` / `theme` / `size`                                                                                                                                                                                                                                                                                               |
| `QDivider`             | `type` （ `horizontal` / `vertical` ）、 `color`                                                                                                                                                                                                                                                                                                                                              |
| `QEmptyPage`           | `image` / `title` / `subTitle` / `btnText` / `showBtn` / `isHalfSize` ，事件 `btnClick`                                                                                                                                                                                                                                                                                                       |
| `QList`                | 容器                                                                                                                                                                                                                                                                                                                                                                                          |
| `QListItem`            | `title` / `subTitle` / `tailDesc` / `isLink` / `isSimple` ，插槽 `icon` / `title` / `subTitle` / `tail` / `tailIcon`                                                                                                                                                                                                                                                                          |
| `QLoading`             | `text` / `showModal` / `modalColor` / `attach` / `zIndex` ， `ref` 暴露 `show()` / `close()`                                                                                                                                                                                                                                                                                                  |
| `QProgressLine`        | `percent` / `width` / `strokeWidth` / `color` / `bgColor`                                                                                                                                                                                                                                                                                                                                     |
| `QProgressCircle`      | `percent` / `r` / `strokeWidth` / `showFilling` / `rotate` / `rotateSpeed`                                                                                                                                                                                                                                                                                                                    |
| `QTabs`                | `defaultIndex` / `theme` / `done` / `onItemSwitchedLock` ，事件 `tab`                                                                                                                                                                                                                                                                                                                         |
| `QTabsItem`            | `name` ，事件 `click`                                                                                                                                                                                                                                                                                                                                                                         |
| `QTextarea`            | `v-model` ， `placeholder` / `maxlength` / `showTextLength` / `inputHeight` / `showContextmenu` ，事件 `change` 、 `blur` 、 `focus` 、 `contextmenu` ， `ref` 暴露 `focus()` / `changeValue()`                                                                                                                                                                                               |
| `QContextMenu`         | `zIndex` / `maxHeight` / `needOverlay` / `anchorMode` / `closeOnClickOutside` / `teleportTo` 等，事件 `open` 、 `close` ， `ref` 暴露 `open({x, y})` / `close()` / `refresh()`                                                                                                                                                                                                                |
| `QContextMenuItem`     | `type` （ `normal` / `checkbox` ）/ `icon` / `disabled` / `modelValue` / `showNextIcon` ，事件 `click` 、 `update:modelValue`                                                                                                                                                                                                                                                                 |
| `QPulldownMenu`        | `v-model` 用 `defaultOption` ， `options` / `prefix` / `width` / `triggerMode` / `size` / `maxHeight` / `menuClass` ，事件 `open` 、 `close` 、 `show` 、 `hide` 、 `change` ，插槽 `prefix` / `input` / `option` / `default`                                                                                                                                                                 |
| `QCollapse`            | 容器，透传 `defaultOpen` / `defaultOpenAnimation` / `canCollapse`                                                                                                                                                                                                                                                                                                                             |
| `QCollapseItem`        | `title` / `id` / `iconLocation` / `hideIcon` / `canCollapse` ，事件 `unfold` 、 `unfold-end` 、 `fold-end` ， `ref` 暴露 `fold()` / `unfold()` / `toggleCollapse()`                                                                                                                                                                                                                           |
| `QInput`               | `v-model` ， `status` / `placeholder` / `autofocus` / `clearable` / `maxlength` / `hasBorder` / `inputTabindex` ，事件 `change` 、 `blur` 、 `focus` 、 `submit` 、 `clear` ，插槽 `prefix` ， `ref` 暴露 `setFocus()` / `setBlur()` / `select()` / `setAllSelectionRange()` / `clearValue()`                                                                                                 |
| `QScrollView`          | `mode` （ `hover` / `always` / `active` / `hidden` ）/ `useLoadMore` / `memoryScrollTop` / `loadMoreIntersectInit` ，事件 `scroll` 、 `loadMore` ， `ref` 暴露 `scrollTo()` / `scrollToWithAnimate()` / `getScrollTop()` / `getScrollHeight()` / `getContainerHeight()`                                                                                                                       |
| `QDialog`              | `v-model` ， `attach` / `offset` / `windowTitle` / `title` / `showModal` / `modalColor` / `clickModalToHide` / `zIndex` / `isHidden` / `showFooter` / `showCloseButton` ，事件 `opened` 、 `closed` 、 `onCloseButtonClick` 、 `mouseenter` 、 `mouseleave` ，插槽 `title` / `footer`                                                                                                         |
| `QDialogInvoker`       | 命令式对话框本体： `title` / `content` / `avatarSlot` / `confirmButtonText` / `cancelButtonText` / `onConfirmed` / `onCanceled` / `escKeyClose` 等， `ref` 暴露 `show()` / `close()` / `update()`                                                                                                                                                                                             |
| `QCircularCloseButton` | macOS 红绿灯关闭按钮， `isFocus` / `theme`                                                                                                                                                                                                                                                                                                                                                    |
| `QSelectButton`        | `options` / `modelValue` ，事件 `change` 、 `update:modelValue` ，选项类型 `SelectButtonOption`                                                                                                                                                                                                                                                                                               |
| `QTooltips`            | `position` / `forcePosition` / `trigger` / `content` / `secondaryContent` / `show` / `delay` / `maxWidth` / `zIndex` / `customStyle` / `container` / `containerMargin` ，事件 `visibleChange` ，默认插槽为触发区域                                                                                                                                                                            |
| `QPopup`               | `v-model` ， `title` / `titlePosition` / `top` / `left` / `showModal` / `modalColor` / `bgColor` / `customClass` / `zIndex` / `clickModalToHide` / `size` （ `small` 320 / `meduim` 480 / `big` 600），事件 `opened` 、 `closed`                                                                                                                                                              |
| `QNotification`        | `isNumber` / `bgBrand` / `content` / `downward` ，事件 `click`                                                                                                                                                                                                                                                                                                                                |
| `QFloatCard`           | `width` / `height` / `teleportTo` / `disableTeleport` / `draggable` / `toggleElement` / `hideWhenClickOutside` / `hideWhenResize` / `hideWhenOutsideScroll` / `preventOutsideScroll` / `direction` / `overflow` / `margin` / `zIndex` / `containerElement` ，事件 `show` 、 `hide` ， `ref` 暴露 `isShow` / `position` / `show({x, y}, {direction, xRevertOffset, yRevertOffset})` / `hide()` |
| `QTooltipsV2`          | `v-model` 控制显隐， `position` （ `top` / `left` / `right` / `bottom` / `follow` ）/ `trigger` （ `hover` / `click` ）/ `allowHover` / `delay` / `hideDelay` / `maxWidth` / `tipMargin` / `activator` / `hideWhenBlur` / `showWhenEllipsis` / `size` 等，插槽 `activator` （ `{ isActive, props }` ）与默认插槽（ `{ isActive }` ）， `ref` 暴露 `floatCardRef` / `getActivatorProps()`      |

| `QContextMenuSeparator` | 菜单分隔线，无参数 |
| `QContextSubMenu` | `icon` / `disabled` / `pure` ，插槽 `label` 与默认插槽（子菜单内容） |
| `QGrayTip` | `icon` / `iconSize` ，默认插槽为提示文案 |
| `QMenu` | 菜单容器， `mixedType` 控制混合类型条目的左侧留白 |
| `QDialogBox` | `show` / `teleportTo` / `disableTeleport` ，默认插槽为对话框内容 |
| `QLikeButton` | `liked` / `count` / `badgeText` / `animating` ，事件 `click` |
| `QMiracleBackground` | `textureTop` / `textureRight` / `textureBottom` / `textureLeft` ，插槽 `colorful` / `texture` |
| `QPopover` | `show` / `positionAnchor` / `anchorMode` / `horizontalFirst` / `bottom` / `overlay` / `teleportTo` / `disabledTeleport` ，事件 `close` |
| `QSearch` | `v-model` ， `placeholder` / `disabled` / `maxlength` / `showWordLimit` / `autofocus` ，事件 `change` 、 `submit` 、 `clear` 、 `focus` 、 `blur` ，插槽 `prefix` / `suffix` |
| `QSelect` | `v-model` ， `options` / `placeholder` / `disabled` / `teleportTo` ，事件 `change` |
| `QSelectMenu` | `customClass` ，插槽默认与 `actions` |
| `QToast` | `items` （ `{ id, text, icon, noIcon, loading }` ）/ `teleportTo` / `disabledTeleport` |
| `QToastItem` | `text` / `icon` / `noIcon` / `loading` |
| `QEndlessList` | `loadingPrev` / `loadingNext` / `threshold` ，事件 `load-prev` 、 `load-next` ，插槽 `prev` / `next` |
| `QColorPicker` | `v-model` （ `#rrggbb`）， `amountMode` （ `rgb` / `hsb` ） |
| `QColorPickerHue` | `v-model` 色相 0–360 |
| `QColorPickerSaturation` | `v-model` 饱和度 0–100， `hue` |
| `QAbstractAppearancePreview` | `texture` ，插槽 `main` / `miracle` / `layer` |
| `QAppearancePreview` | 外观预览容器，默认插槽 |
| `QAnnouncementDialog` | `v-model` ， `title` ，插槽 `footer` |
| `QDatePicker` | `v-model` （ `YYYY-MM-DD`）， `placeholder` / `disabled` ，事件 `change` |
| `QAdvertisement` | `items` / `v-model` 当前索引 / `autoHeight` ，事件 `close` 、 `more-click` ，插槽 `content` |
| `QVersionSelector` | `versions` / `v-model` 选中版本 / `loading` / `loadingMore` / `filter` / `msg` / `isWindows` ，事件 `confirm` 、 `cancel` 、 `load-more` 、 `update:filter` |

## 指令

| 指令        | 说明                                                                                                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vTooltips` | 等价原 `v-tooltips` ：值可以是字符串或参数对象（ `text` / `position` / `trigger` / `delay` / `maxWidth` / `attrs` 等）。内部渲染 `QTooltipsV2` ，并在挂载后把 `getActivatorProps()` 返回的事件绑到宿主元素上，更新时只同步参数 |

```vue
<script setup lang="ts">
import { vTooltips } from "@clovernt/ui";
</script>

<template>
    <button v-tooltips="'复制'">
        复制
    </button>
    <button v-tooltips="{ text: '置顶', position: 'bottom', trigger: 'click' }">
        置顶
    </button>
</template>
```

全局安装时会自动注册为 `v-tooltips` 。

## 与反编译实现的差异

- 图标资源（`QIconAnimate`、`QIcon`）不内置。对应位置渲染带类名的空节点，内容用插槽补，例如 `QButton` 的 `#loading`、`QListItem` 的 `#icon`。
- `QEmptyPage` 的 `imageType` 枚举保留，但不内置 SVG；用 `image` 传入 SVG 字符串。
- 无障碍指令（`vBfButton`、`vBfSwitch`、`bf-checkbox` 等）未移植。`bfParams` prop 保留以兼容 API，不产生 DOM。
- `QProgressCircle` 的旋转动画用 Web Animations API，与原实现一致。
- `QContextMenu` 的子菜单（`SubMenu`）未实现；`items` prop 保留但与原实现一样不参与渲染，内容走默认插槽。
- `QContextMenuItem` 的 `index` 恒为 `-1`：原实现依赖 `bf-menu-item` 指令写入 `role="menuitem"`，该指令未移植。
- `QPulldownMenu` 的 `bf-button` 无障碍参数未生效；`type="input"` 的键盘上下选择已实现。
- `QInput` / `QTextarea` 的右键 `TextContextMenu`（复制 / 剪切 / 粘贴）未移植，`showContextmenu` prop 保留但无菜单。
- `QCollapseItem` 的高度过渡依赖 `ResizeObserver` 与 `--contentHeight` 等 CSS 变量，宿主样式需提供对应的 transition 定义。
- `QDialog` 的 `fade-outside` / `fade-inside` 过渡类名与宿主一致，需要宿主 CSS 提供对应动画。
- `QDialog` 原实现通过 `PREFERRED_TELEPORT` 注入把子级弹层挂到对话框内部；该宿主注入键未移植，子级弹层默认仍挂到 `body`。
- 命令式对话框用 `createDialog(options)`，等价于原 `$dialog`；关闭后自动卸载实例。`footer` 只走插槽，与原始 render 一致。
- `QTooltips` 只做定位计算，`.q-tooltips__content` 的 `position: absolute` 等样式需宿主提供；`trigger="manual"` 时由外部通过 `show` 控制显隐。
- `QPopup` 与 `QDialog` 一样依赖宿主的 `fade-outside` / `fade-inside` 过渡；它不 Teleport，位置由 `top` / `left` 与宿主 CSS 决定。`top` / `left` 默认 `"auto"`，原实现会生成 `NaNpx`（浏览器忽略该声明），此处保持一致。
- `QNotification` 的图标用带类名的空 `<i>` 占位，实际 SVG 由宿主的 `q-icon` 样式提供。
- `QFloatCard` 的 click-outside 指令（`vOnClickOutside`）未引入依赖，改为在 `show()` 时于 document 上注册 capture 阶段的 `click` / `contextmenu` 监听，行为与原指令一致（命中 `toggleElement` 时阻断事件并隐藏）。
- `QTooltipsV2` 基于 `QFloatCard` 实现，`activator` 插槽需要把 `props` 展开到触发元素上；也可以改用 `vTooltips` 指令。`window.PCQQKIT_DEBUG` 调试开关保留。
- `vTooltips` 的 `attrs` 会作为透传属性挂到 `QTooltipsV2` 根节点（即 `QFloatCard`）上；指令只在挂载时绑定一次事件，后续修改 `trigger` 等参数不会重新绑定。
