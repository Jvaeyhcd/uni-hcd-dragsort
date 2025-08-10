<template>
    <view>
        <hcd-dragsort 
            ref="dragSorts"
            :height="dragHeight" 
            :list="dataList" 
            :rowHeight="60" 
            :feedbackGenerator="true"
            @confirm="confirmSort"
            @change="changeSort"></hcd-dragsort>
    </view>
</template>

<script>
    import HcdDragsort from '../../uni_modules/hcd-dragsort/components/hcd-dragsort/hcd-dragsort.vue';
    export default {
        components: {
            HcdDragsort,
        },
        data() {
            return {
                dragHeight: 0,
                dataList: []
            }
        },
        onLoad() {
            var systemInfo = uni.getSystemInfoSync();
            console.log(systemInfo);
            var statusBarHeight = systemInfo.statusBarHeight;
            var navigationHeight = statusBarHeight + 44;
            this.dragHeight = systemInfo.screenHeight - navigationHeight;
            for (var i = 1; i < 100; i++) {
                this.dataList.push({
                    name: i + ''
                })
            }
        },
        methods: {
            confirmSort(e) {
                console.log(e)
            },
            changeSort(e) {
                console.log(e)
            }
        }
    }
</script>

<style>
    
</style>