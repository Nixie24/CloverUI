<script setup lang="ts">
import { ref } from "vue";
import { createDialog } from "../components/dialog";
import { iconSizes } from "../components/icon-sizes";
import QBadge from "../components/QBadge.vue";
import QButton from "../components/QButton.vue";
import QCheckbox from "../components/QCheckbox.vue";
import QCircularCloseButton from "../components/QCircularCloseButton.vue";
import QCollapse from "../components/QCollapse.vue";
import QCollapseItem from "../components/QCollapseItem.vue";
import QColorPicker from "../components/QColorPicker.vue";
import QContextMenu from "../components/QContextMenu.vue";
import QContextMenuItem from "../components/QContextMenuItem.vue";
import QContextMenuSeparator from "../components/QContextMenuSeparator.vue";
import QContextSubMenu from "../components/QContextSubMenu.vue";
import QDatePicker from "../components/QDatePicker.vue";
import QDialog from "../components/QDialog.vue";
import QDivider from "../components/QDivider.vue";
import QEmptyPage from "../components/QEmptyPage.vue";
import QEndlessList from "../components/QEndlessList.vue";
import QGrayTip from "../components/QGrayTip.vue";
import QIcon from "../components/QIcon.vue";
import QIconAnimate from "../components/QIconAnimate.vue";
import QInput from "../components/QInput.vue";
import QLikeButton from "../components/QLikeButton.vue";
import QList from "../components/QList.vue";
import QListItem from "../components/QListItem.vue";
import QLoading from "../components/QLoading.vue";
import QNotification from "../components/QNotification.vue";
import QPopover from "../components/QPopover.vue";
import QProgressCircle from "../components/QProgressCircle.vue";
import QProgressLine from "../components/QProgressLine.vue";
import QRadio from "../components/QRadio.vue";
import QScrollView from "../components/QScrollView.vue";
import QSearch from "../components/QSearch.vue";
import QSelect from "../components/QSelect.vue";
import QSwitch from "../components/QSwitch.vue";
import QTabs from "../components/QTabs.vue";
import QTabsItem from "../components/QTabsItem.vue";
import QTag from "../components/QTag.vue";
import QTextarea from "../components/QTextarea.vue";
import QToast from "../components/QToast.vue";
import QTooltip from "../components/QTooltip.vue";
import { vTooltips } from "../directives/tooltips";

const inputValue = ref("可编辑文本");
const textareaValue = ref("QTextarea 支持字数统计");
const switchValue = ref(true);
const checkboxValue = ref(true);
const radioValue = ref("a");
const selectValue = ref<string | number | null>("all");
const smallSelectValue = ref<string | number | null>(null);
const tabName = ref("buttons");
const lastContextMenuAction = ref("");
const emptyAction = ref("");
const contextMenu = ref<InstanceType<typeof QContextMenu>>();

const selectOptions = [
    { label: "全部", value: "all" },
    { label: "仅启用", value: "enabled" },
    { label: "仅停用", value: "disabled" },
];

const searchValue = ref("");
const searchSubmit = ref("");
const dateValue = ref("");
const colorValue = ref("#4a90e2");
const likeLiked = ref(false);
const likeCount = ref(12);
const likeAnimating = ref(false);
const endlessItems = [
    "列表内容一",
    "列表内容二",
    "列表内容三",
    "列表内容四",
    "列表内容五",
];

const toastItems = ref<{ id: number; text: string; icon?: string; noIcon?: boolean }[]>([]);
let toastSeq = 0;
const dialogOpen = ref(false);
const popoverOpen = ref(false);
const commandResult = ref("");
const loading = ref<InstanceType<typeof QLoading>>();
const scrollItems = Array.from({ length: 20 }, (_, index) => `滚动内容 ${index + 1}`);
const iconNames = Object.keys(iconSizes).sort();

function pushToast() {
    toastSeq += 1;
    const id = toastSeq;
    // 依次演示三种形态：纯文字、带图标、无图标胶囊
    const variants = [
        { text: `第 ${id} 条提示` },
        { text: `第 ${id} 条提示`, icon: "tips_done" },
        { text: `第 ${id} 条提示`, noIcon: true },
    ];
    toastItems.value = [
        ...toastItems.value,
        {
            id,
            ...variants[(id - 1) % variants.length],
        },
    ];
    window.setTimeout(() => {
        toastItems.value = toastItems.value.filter(item => item.id !== id);
    }, 2400);
}

function showLoading() {
    loading.value?.show();
    window.setTimeout(() => {
        loading.value?.close();
    }, 1200);
}

function onLike() {
    likeLiked.value = !likeLiked.value;
    likeCount.value += likeLiked.value
        ? 1
        : -1;
    likeAnimating.value = true;
    window.setTimeout(() => {
        likeAnimating.value = false;
    }, 600);
}

function openMenu(event: MouseEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    contextMenu.value?.open({ x: rect.left, y: rect.bottom + 4 });
}

function onMenuClick(event: MouseEvent, param: { params?: Record<string, unknown> }) {
    lastContextMenuAction.value = String(param.params?.label ?? "");
}

function openDialog() {
    dialogOpen.value = true;
}

function openCommandDialog() {
    createDialog({
        title: "命令式对话框",
        content: "createDialog 挂载同一个 QDialog，关闭动画结束后自动卸载。",
        showConfirm: true,
        showCancel: true,
        onConfirm: () => {
            commandResult.value = "已确认";
        },
        onCancel: () => {
            commandResult.value = "已取消";
        },
    });
}

function onEmptyCreate() {
    emptyAction.value = "已点击立即创建";
}
</script>

<template>
    <div class="clui-page">
        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    按钮与标记
                </h4>
                <span class="clui-section__desc">QButton / QTag / QBadge / QDivider</span>
            </header>
            <div class="clui-card">
                <div class="clui-row">
                    <QButton theme="primary">
                        主要按钮
                    </QButton>
                    <QButton theme="secondary">
                        次要按钮
                    </QButton>
                    <QButton theme="error">
                        危险按钮
                    </QButton>
                </div>
                <div class="clui-row">
                    <QButton size="large">
                        大号
                    </QButton>
                    <QButton size="middle">
                        中号
                    </QButton>
                    <QButton size="small">
                        小号
                    </QButton>
                    <QButton disabled>
                        禁用
                    </QButton>
                    <QButton loading>
                        加载中
                    </QButton>
                </div>
                <QDivider />
                <div class="clui-row">
                    <QTag color="orange">
                        橙色标签
                    </QTag>
                    <QTag color="blue">
                        蓝色标签
                    </QTag>
                    <QTag color="purple">
                        紫色标签
                    </QTag>
                    <QBadge :count="5">
                        <span class="clui-badge-anchor">5</span>
                    </QBadge>
                    <QBadge :count="120">
                        <span class="clui-badge-anchor">99+</span>
                    </QBadge>
                    <QBadge text="新">
                        <span class="clui-badge-anchor">文</span>
                    </QBadge>
                    <QBadge :count="1" is-dot>
                        <span class="clui-badge-anchor">•</span>
                    </QBadge>
                </div>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    表单控件
                </h4>
                <span class="clui-section__desc">QInput / QTextarea / QSwitch / QCheckbox / QRadio / QSelect</span>
            </header>
            <div class="clui-card">
                <div class="clui-grid">
                    <label class="clui-field">
                        <span class="clui-field__label">QInput</span>
                        <QInput v-model="inputValue" placeholder="请输入内容" clearable />
                    </label>
                    <label class="clui-field">
                        <span class="clui-field__label">QSelect（默认尺寸）</span>
                        <QSelect v-model="selectValue" :options="selectOptions" clearable />
                    </label>
                    <label class="clui-field">
                        <span class="clui-field__label">QSelect（small）</span>
                        <QSelect
                            v-model="smallSelectValue"
                            :options="selectOptions"
                            size="small"
                            placeholder="未选择"
                        />
                    </label>
                </div>
                <label class="clui-field">
                    <span class="clui-field__label">QTextarea</span>
                    <QTextarea v-model="textareaValue" :maxlength="60" show-text-length />
                </label>
                <div class="clui-row">
                    <QSwitch v-model="switchValue" />
                    <span class="clui-field__label">QSwitch</span>
                    <QCheckbox v-model="checkboxValue" label="QCheckbox" />
                    <QRadio v-model="radioValue" value="a" label="选项 A" />
                    <QRadio v-model="radioValue" value="b" label="选项 B" />
                </div>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    数据展示
                </h4>
                <span class="clui-section__desc">QList / QProgressLine / QProgressCircle / QNotification / QCircularCloseButton / QEmptyPage</span>
            </header>
            <div class="clui-card">
                <QList>
                    <QListItem title="列表项标题" sub-title="副标题说明" tail-desc="详情" />
                    <QListItem title="简单模式" sub-title="is-simple" is-simple />
                </QList>
                <div class="clui-row">
                    <QProgressLine :percent="40" :width="120" />
                    <QProgressCircle :percent="65" show-filling>
                        <span>65%</span>
                    </QProgressCircle>
                    <QNotification content="3" is-number bg-brand />
                    <QCircularCloseButton is-focus />
                </div>
                <QEmptyPage
                    title="空状态标题"
                    sub-title="这里是一段空状态说明"
                    btn-text="立即创建"
                    @btn-click="onEmptyCreate"
                />
                <span v-if="emptyAction" class="clui-field__label">{{ emptyAction }}</span>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    图标与交互
                </h4>
                <span class="clui-section__desc">QIcon / QIconAnimate / QLikeButton / QGrayTip / QSearch / QDatePicker</span>
            </header>
            <div class="clui-card">
                <div class="clui-row">
                    <QIcon name="search" size="16" />
                    <QIcon name="close" size="16" />
                    <QIcon name="like" size="16" />
                    <QIcon name="calendar" size="16" />
                    <QIconAnimate name="LoadingWhite" :size="16" />
                    <QIconAnimate name="LoadingRed" :size="16" />
                </div>
                <div class="clui-field">
                    <span class="clui-field__label">全部图标（{{ iconNames.length }}）</span>
                    <div class="clui-icon-wall">
                        <QScrollView mode="always">
                            <div class="clui-icon-wall__grid">
                                <span
                                    v-for="name in iconNames"
                                    :key="name"
                                    v-tooltips="{ text: name }"
                                    class="clui-icon-wall__cell"
                                >
                                    <QIcon :name="name" size="24" />
                                </span>
                            </div>
                        </QScrollView>
                    </div>
                </div>
                <div class="clui-row">
                    <QLikeButton
                        :liked="likeLiked"
                        :count="likeCount"
                        :animating="likeAnimating"
                        @click="onLike"
                    />
                    <QLikeButton :liked="true" :count="8" badge-text="热" />
                </div>
                <QGrayTip icon="tips_noraml" icon-size="16">
                    这是一条灰色提示，用于弱化的系统说明。
                </QGrayTip>
                <div class="clui-grid">
                    <label class="clui-field">
                        <span class="clui-field__label">QSearch</span>
                        <QSearch
                            v-model="searchValue"
                            placeholder="搜索"
                            :maxlength="20"
                            show-word-limit
                            @submit="searchSubmit = searchValue"
                        />
                    </label>
                    <label class="clui-field">
                        <span class="clui-field__label">QDatePicker</span>
                        <QDatePicker v-model="dateValue" placeholder="选择日期" />
                    </label>
                </div>
                <span v-if="searchSubmit" class="clui-field__label">
                    已提交搜索：{{ searchSubmit }}
                </span>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    滚动列表
                </h4>
                <span class="clui-section__desc">QEndlessList</span>
            </header>
            <div class="clui-card">
                <div class="clui-endless">
                    <QEndlessList>
                        <div v-for="item in endlessItems" :key="item" class="clui-endless__item">
                            {{ item }}
                        </div>
                    </QEndlessList>
                </div>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    标签页与折叠
                </h4>
                <span class="clui-section__desc">QTabs / QTabsItem / QCollapse / QCollapseItem</span>
            </header>
            <div class="clui-card">
                <QTabs :default-index="tabName" @tab="tabName = $event">
                    <QTabsItem name="buttons">
                        按钮
                    </QTabsItem>
                    <QTabsItem name="forms">
                        表单
                    </QTabsItem>
                    <QTabsItem name="layers">
                        浮层
                    </QTabsItem>
                </QTabs>
                <div class="clui-tab-body">
                    当前标签：{{ tabName }}
                </div>
                <QCollapse>
                    <QCollapseItem title="折叠面板一">
                        折叠内容一
                    </QCollapseItem>
                    <QCollapseItem title="折叠面板二">
                        折叠内容二
                    </QCollapseItem>
                </QCollapse>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    浮层
                </h4>
                <span class="clui-section__desc">QContextMenu / QContextSubMenu / QTooltip / v-tooltips</span>
            </header>
            <div class="clui-card">
                <div class="clui-row">
                    <QButton theme="secondary" @click="openMenu">
                        打开上下文菜单
                    </QButton>
                    <QButton theme="secondary" @click="openDialog">
                        打开对话框
                    </QButton>
                    <span v-tooltips="{ text: '这是 v-tooltips 提示' }" class="clui-field__label">
                        悬停查看提示
                    </span>
                    <QTooltip position="top">
                        <template #activator="{ props }">
                            <QButton v-bind="props" theme="secondary">
                                悬停查看 QTooltip
                            </QButton>
                        </template>
                        QTooltip 会自动换行，容器包裹文字
                    </QTooltip>
                </div>
                <span v-if="lastContextMenuAction" class="clui-field__label">
                    上次选择：{{ lastContextMenuAction }}
                </span>
                <QContextMenu ref="contextMenu">
                    <QContextMenuItem :emit-params="{ label: '菜单项一' }" @click="onMenuClick">
                        菜单项一
                    </QContextMenuItem>
                    <QContextMenuItem :emit-params="{ label: '菜单项二' }" @click="onMenuClick">
                        菜单项二
                    </QContextMenuItem>
                    <QContextMenuSeparator />
                    <QContextSubMenu icon="setting">
                        <template #label>
                            更多操作
                        </template>
                        <QContextMenuItem :emit-params="{ label: '子菜单项一' }" @click="onMenuClick">
                            子菜单项一
                        </QContextMenuItem>
                        <QContextMenuItem :emit-params="{ label: '子菜单项二' }" @click="onMenuClick">
                            子菜单项二
                        </QContextMenuItem>
                    </QContextSubMenu>
                    <QContextMenuItem :emit-params="{ label: '菜单项三' }" @click="onMenuClick">
                        菜单项三
                    </QContextMenuItem>
                </QContextMenu>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    颜色选择
                </h4>
                <span class="clui-section__desc">QColorPicker</span>
            </header>
            <div class="clui-card">
                <div class="clui-field">
                    <span class="clui-field__label">选中颜色：{{ colorValue }}</span>
                    <!-- 包一层普通块，避免 QColorPicker 成为 flex item 让 4001 的 z-index 生效压住上下文菜单 -->
                    <div>
                        <QColorPicker v-model="colorValue" />
                    </div>
                </div>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    选择与菜单
                </h4>
                <span class="clui-section__desc">QSelect / QTooltip / QPopover</span>
            </header>
            <div class="clui-card">
                <div class="clui-grid">
                    <label class="clui-field">
                        <span class="clui-field__label">QSelect</span>
                        <QSelect v-model="selectValue" :options="selectOptions" placeholder="请选择" />
                    </label>
                    <label class="clui-field">
                        <span class="clui-field__label">QTooltip（长文本换行）</span>
                        <QTooltip max-width="240" position="top">
                            <template #activator="{ props }">
                                <QButton v-bind="props" theme="secondary">
                                    悬停查看长文本
                                </QButton>
                            </template>
                            这是一段较长的提示文本，用来验证 tooltip 容器能随内容换行并完整包裹文字。
                        </QTooltip>
                    </label>
                    <label class="clui-field">
                        <span class="clui-field__label">QPopover</span>
                        <span
                            class="clui-popover-anchor"
                            style="anchor-name: --clui-popover-demo"
                        >
                            <QButton theme="secondary" @click="popoverOpen = !popoverOpen">
                                切换 QPopover
                            </QButton>
                        </span>
                        <QPopover
                            :show="popoverOpen"
                            anchor-mode
                            horizontal-first
                            :overlay="false"
                            position-anchor="--clui-popover-demo"
                            @close="popoverOpen = false"
                        >
                            <div class="clui-popover-body">
                                QPopover 通过 CSS anchor 定位，点击按钮切换显示。
                            </div>
                        </QPopover>
                    </label>
                </div>
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    弹窗与提示
                </h4>
                <span class="clui-section__desc">QDialog / createDialog / QToast / QLoading</span>
            </header>
            <div class="clui-card">
                <div class="clui-row">
                    <QButton theme="secondary" @click="dialogOpen = true">
                        打开 QDialog
                    </QButton>
                    <QButton theme="secondary" @click="openCommandDialog">
                        打开命令式对话框
                    </QButton>
                    <QButton theme="secondary" @click="pushToast">
                        弹出 QToast
                    </QButton>
                    <QButton theme="secondary" @click="showLoading">
                        显示 QLoading
                    </QButton>
                </div>
                <p
                    v-if="commandResult"
                    class="clui-hint"
                >
                    createDialog 返回：{{ commandResult }}
                </p>
                <QDialog
                    v-model="dialogOpen"
                    title="QDialog 示例"
                >
                    QDialog 合并了弹窗、确认框、公告与全屏容器，遮罩、关闭按钮和焦点管理都内置。
                    <template #footer>
                        <QButton theme="primary" @click="dialogOpen = false">
                            确定
                        </QButton>
                        <QButton theme="secondary" @click="dialogOpen = false">
                            取消
                        </QButton>
                    </template>
                </QDialog>
                <QToast :items="toastItems" />
                <QLoading ref="loading" text="加载中…" />
            </div>
        </section>

        <section class="clui-section">
            <header class="clui-section__head">
                <h4 class="clui-section__title">
                    滚动
                </h4>
                <span class="clui-section__desc">QScrollView</span>
            </header>
            <div class="clui-card">
                <div class="clui-field">
                    <span class="clui-field__label">QScrollView</span>
                    <div class="clui-scrollview">
                        <QScrollView mode="always">
                            <div v-for="item in scrollItems" :key="item" class="clui-scrollview__item">
                                {{ item }}
                            </div>
                        </QScrollView>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>
