declare module "*.vue" {
    import type { DefineComponent } from "vue";
    /*
     * vue-tsc 能直接解析 SFC，这个声明只在纯 tsc 场景（如 eslint 的
     * type-aware 规则）下兜底，避免 .vue 导入被解析成 error 类型。
     */
    const component: DefineComponent<object, object, any>;
    export default component;
}
