<template>
    <view class="hcd-drag-sort" :style="{height: height + 'px'}">
        <view class="row-box-shadow" id="shadowRowBox">
            <view class="drag-row-shadow" :style="{height: rowHeight + 'px'}" id="shadowRow">
                <!-- 自定义列表 -->
                <text style="width: 75%;margin-left: 20px;">{{shadowRow.name}}</text>
            </view>
        </view>
        <!-- 拖拽列表 -->
        <!-- #ifdef MP-WEIXIN || APP || H5 -->
        <!-- #ifdef APP -->
        <scroll-view class="scroll-view"
            :id="'scrollView_' + guid"
            :style="{height: height + 'px'}" 
            :scroll-top="scrollViewTop"
            @scroll="renderDrag.scroll"
            :scroll-with-animation="scrollWithAnimation"
            :scroll-into-view="scrollToView"
            :scroll-y="true">
            <view class="drag-list">
                <view class="row-box ani" v-for="(row, index) in dragList" :key="row.drag_id">
                    <view class="drag-row" :style="{height: rowHeight + 'px'}"
                        :data-sort="row.drag_sort"
                        :data-id="row.drag_id"
                        :id="row.drag_id"
                        @touchstart="renderDrag.touchstart"
                        @touchmove="renderDrag.touchmove"
                        @touchend="renderDrag.touchend">
                        <!-- 自定义列表 -->
                        <text style="width: 75%;margin-left: 20px;">{{row.name}}</text>
                    </view>
                </view>
            </view>
        </scroll-view>
        <!-- 数据跳板 -->
        <view id="dataView" style="display: none !important;" :data-guid="guid" :prop="wxsDataStr"
            :change:prop="renderDrag.receiveData">触发renderjs跳板,请勿删除</view>
        <view style="display: none !important;" :prop="scrollCommand" :change:prop="renderDrag.runCommand">
            触发renderjs跳板,请勿删除</view>
        <!-- #endif -->
        <!-- #ifdef MP-WEIXIN || H5 -->
        <scroll-view class="scroll-view"
            :id="'scrollView_' + guid"
            :style="{height: height + 'px'}" 
            :scroll-top="scrollViewTop"
            @scroll="wxsDrag.scroll"
            :scroll-with-animation="scrollWithAnimation"
            :scroll-into-view="scrollToView"
            :scroll-y="true">
            <view class="drag-list">
                <view class="row-box ani" v-for="(row, index) in dragList" :key="row.drag_id">
                    <view class="drag-row" :style="{height: rowHeight + 'px'}"
                        :data-sort="row.drag_sort"
                        :data-id="row.drag_id"
                        :id="row.drag_id"
                        @touchstart="wxsDrag.touchstart"
                        @touchmove="wxsDrag.touchmove"
                        @touchend="wxsDrag.touchend">
                        <!-- 自定义列表 -->
                        <text style="width: 75%;margin-left: 20px;">{{row.name}}</text>
                    </view>
                </view>
            </view>
        </scroll-view>
        <!-- 数据跳板 -->
        <view id="dataView" style="display: none !important;" :data-guid="guid" :prop="wxsDataStr"
            :change:prop="wxsDrag.receiveData">触发wxs跳板,请勿删除</view>
        <!-- #ifdef APP-VUE || H5 -->
        <view style="display: none !important;" :prop="scrollCommand" :change:prop="renderDrag.runCommand">
            触发renderjs跳板,请勿删除</view>
        <!-- #endif -->
        <!-- #endif -->
        <!-- #endif -->
    </view>
</template>

<!-- #ifdef MP-WEIXIN || H5 -->
<script src="./wx.wxs" module="wxsDrag" lang="wxs"></script>
<!-- #endif -->

<script module="renderDrag" lang="renderjs">
    import renderjs from './render.js'
    export default {
        data() {
            return {
                e: null,
                scrollView: null,
                animationFrameID: null,
            }
        },
        methods: {
            touchstart(e, ownerInstance) {
                renderjs.touchstart(e, ownerInstance)
            },
            touchmove(e, ownerInstance) {
                renderjs.touchmove(e, ownerInstance)
            },
            touchend(e, ownerInstance) {
                renderjs.touchend(e, ownerInstance)
            },
            scroll(e, ownerInstance) {
                renderjs.scroll(e, ownerInstance)
            },
            receiveData(e, state, instance) {
                renderjs.receiveData(e, state, instance)
            },
            runCommand(e) {
                if (e == null) {
                    return;
                }
                this.e = e;
                this.getScrollView(document.getElementById("scrollView_" + this.e.guid));
                window.cancelAnimationFrame(this.animationFrameID);
                this.animationFrameID = window.requestAnimationFrame(this.animation);
                if (e.command == "stop") {
                    
                    window.cancelAnimationFrame(this.animationFrameID);
                    return;
                }
            },
            animation() {
                if (this.e.command == "stop") {
                    window.cancelAnimationFrame(this.animationFrameID);
                    return;
                }
                // 计算最大滚动高度
                var maxScrollTop = this.e.rowLength * this.e.rowHeight - this.e.listHeight;
                if (this.e.command == "up") {
                    this.scrollView.scrollTop -= 3;
                } else if (this.e.command == "down") {
                    this.scrollView.scrollTop += 3;
                }
                if (this.scrollView.scrollTop < 0) {
                    this.scrollView.scrollTop = 0;
                    window.cancelAnimationFrame(this.animationFrameID);
                }
                if (this.scrollView.scrollTop > maxScrollTop) {
                    this.scrollView.scrollTop = maxScrollTop;
                    window.cancelAnimationFrame(this.animationFrameID);
                }
                this.animationFrameID = window.requestAnimationFrame(this.animation);
            },
            getScrollView(DOM) {
                if (this.scrollView != null) {
                    return this.scrollView;
                }
                var styleStr = DOM.getAttribute("style");
                
                if (DOM.className == "uni-scroll-view" && styleStr != null 
                    && styleStr.indexOf("overflow") > -1 && styleStr.indexOf("auto") > -1) {
                    this.scrollView = DOM;
                    return DOM;
                } else {
                    this.getScrollView(DOM.firstChild);
                }
            }
        },
    }
</script>

<script>
    export default {
        name: "hcd-dragsort",
        props: {
            height: {
                type: Number,
                default: 0
            },
            rowHeight: {
                type: Number,
                default: 44
            },
            // 是否开启拖动震动反馈
            feedbackGenerator: {
                type: Boolean,
                default: false
            },
            // 是否开启长按拖动
            longTouch: {
                type: Boolean,
                default: true
            },
            longTouchTime: {
                type: Number,
                default: 300
            },
            autoScroll: {
                value: Boolean,
                default: true
            },
            list: {
                type: Array,
                default: []
            }
        },
        // #ifdef VUE3
        emits: ['change', 'confirm'],
        // #endif
        watch: {
            longTouch(val) {
                // #ifdef VUE3
                if (!val) {
                    console.error("vue3目前仅支持长按拖拽！");
                }
                // #endif
                
                this.pushWxsData("longTouch", val);
            },
            longTouchTime(val) {
                this.pushWxsData("longTouchTime", val);
            },
            feedbackGenerator(val) {
                this.pushWxsData("feedbackGenerator", val);
            },
            autoScroll(val) {
                this.pushWxsData("autoScroll", val);
            },
            list: {
                handler(val) {
                    this.initList(val);
                },
                immediate: true,
                deep: true
            },
            height: {
                handler(val) {
                    this.listHeight = val;
                    this.pushWxsData("listHeight", this.listHeight);
                },
                immediate: true
            }
        },
        data() {
            return {
                guid: "",
                isAppH5: true,
                shadowRow: {},
                dragList: [],
                listHeight: this.height,
                
                // 控制滑动
                scrollViewTop: 0,               // 滚动条位置
                scrollCommand: null,            // 
                isDraging: false,               // 是否正在拖拽
                isScrolling: false,             // 是否正在滚动视图
                scrollWithAnimation: false,     // 滚动动画
                scrollTimer: null,              // 定时器控制滚动
                wxsDataObj: [],
                wxsDataStr: "[]",
                scrollToView: ""
            };
        },
        mounted() {
            this.guid = this.genGuid();
            
            const res = uni.getSystemInfoSync();
            
            // #ifdef MP-WEIXIN
            this.scrollWithAnimation = true;
            this.isAppH5 = false;
            // #endif
            
            if (this.height == 0) {
                this.listHeight = res.windowHeight;
                // #ifdef VUE3
                if (res.windowHeight == res.screenHeight) {
                    this.listHeight = res.windowHeight - 45 - res.statusBarHeight;
                }
                // #endif
            }
            
			this.pushWxsData('isAppH5', this.isAppH5);
            this.pushWxsData("listHeight", this.listHeight);
            this.pushWxsData("longTouch", this.longTouch);
        },
        methods: {
            // 开始滚动
            runScroll(command, maxHeight) {
                if (command == "up") {
                    this.scrollViewTop -= 5;
                }
                if (command == "down") {
                    this.scrollViewTop += 5;
                }
                if (this.scrollViewTop < 0) {
                    this.scrollViewTop = 0;
                    clearInterval(this.scrollTimer);
                }
                if (this.scrollViewTop > maxHeight) {
                    this.scrollViewTop = maxHeight;
                    clearInterval(this.scrollTimer);
                }
            },
            // 停止滚动
            stopScroll() {
                this.scrollTimer != null && clearInterval(this.scrollTimer);
                this.isScrolling = false;
            },
            getMoveRow(drag_sort) {
                for (var i = 0; i < this.dragList.length; i++) {
                    if (this.dragList[i].drag_sort == drag_sort) {
                        return JSON.parse(JSON.stringify(this.dragList[i]));
                    }
                }
            },
            genGuid() {
                function S4() {
                    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
                }
                return (S4() + S4() + "_" + S4() + "_" + S4() + "_" + S4() + "_" + S4() + S4() + S4());
            },
            initList() {
                var tmpList = JSON.parse(JSON.stringify(this.list));
                for (var i = 0, len = tmpList.length; i < len; i++) {
                    // 组件内赋予临时id和sort
                    if (!tmpList[i].hasOwnProperty("drag_id")) {
                        tmpList[i].drag_id = "drag_id_" + this.genGuid();
                    }
                    tmpList[i].drag_sort = i;
                }
                if (this.dragList.length > 0) {
                    let self = this
                    setTimeout(function() {
                        self.dragList.splice(0, self.dragList.length, ...tmpList);
                    }, 50);
                } else {
                    this.dragList = JSON.parse(JSON.stringify(tmpList));
                }
                this.pushWxsData("lastInitTime", (new Date()).valueOf());
            },
            pushWxsData(key = null, val = null) {
                this.wxsDataObj.splice(0, 8, ["guid", this.guid],
                    ["listLength", this.dragList.length],
                    ["listHeight", this.listHeight],
                    ['isAppH5', this.isAppH5],
                    ["longTouch", this.longTouch],
                    ["longTouchTime", this.longTouchTime],
                    ["feedbackGenerator", this.feedbackGenerator],
                    ["autoScroll", this.autoScroll]);
                    
                var index = -1;
                for (var i = 0; i < this.wxsDataObj.length; i++) {
                    if (this.wxsDataObj[i][0] == key) {
                        index = i;
                        break;
                    }
                }
                if (index > -1) {
                    this.wxsDataObj[index][1] = val;
                } else {
                    this.wxsDataObj.push([key, val]);
                }
                
                if (this.guid == "") {
                    return;
                }
                this.wxsDataStr = JSON.stringify(this.wxsDataObj);
            },
            pageScroll(e) {
                
                if (e.command == "up" || e.command == "down") {
                    if (!this.isDraging) {
                        this.isDraging = true;
                        this.scrollViewTop = e.scrollTop;
                    }
                    if (this.isScrolling) {
                        return;
                    }
                    this.isScrolling = true;
                    
                    if (this.isAppH5) {
                        e.listHeight = this.listHeight;
                        e.rowHeight = this.rowHeight;
                        e.rowLength = this.dragList.length;
                        this.scrollCommand = e;
                        return;
                    }
                    
                    this.scrollTimer != null && clearInterval(this.scrollTimer);
                    var maxHeight = this.rowHeight * this.dragList.length - this.listHeight;
                    var runTick = true;
                    // 逻辑层传递到视图层需要时间，可能会出现滚动不流畅现象
                    this.scrollTimer = setInterval(() => {
                        if (!runTick) {
                            return;
                        }
                        this.runScroll(e.command, maxHeight);
                        runTick = false;
                        this.$nextTick(function() {
                            runTick = true;
                        });
                    }, 16.6);
                }
                
                // 停止滚动
                if (e.command == "stop") {
                    // #ifdef APP || H5 || APP-HARMONY
                    // 停止指定传递到renderjs
                    this.scrollCommand = e;
                    // #endif
                    this.isScrolling && this.stopScroll();
                }
            },
            sort(e) {
                this.stopScroll();
                this.isDraging = false;
                var moveRow = this.getMoveRow(e.index);
                delete moveRow.drag_id;
                delete moveRow.drag_sort;
                
                var list = JSON.parse(JSON.stringify(this.dragList));
                var tmpList = [];
                for (var i = 0; i < list.length; i++) {
                    delete list[i].drag_id;
                    delete list[i].drag_sort;
                    var index = e.sortArray[i];
                    this.dragList[i].drag_sort = index;
                    tmpList[index] = list[i];
                }
                this.$emit("confirm", {
                    list: tmpList,
                    index: e.index,
                    moveTo: e.offset,
                    moveRow: moveRow
                });
            },
            change(e) {
                e.moveRow = this.getMoveRow(e.index);
                // 清除组件临时赋予的id
                delete e.moveRow.drag_id;
                delete e.moveRow.drag_sort;
                this.$emit("change", e);
            },
            vibrate() {
                uni.vibrateShort()
            },
            loadShadowRow(e) {
                this.shadowRow = this.getMoveRow(e.rowSort);
            },
            getNowList() {
            	let list = JSON.parse(JSON.stringify(this.dragList));
            	let tmpList = [];
            	for (let i = 0, len = list.length; i < len; i++) {
            		let tmpSotr = list[i].drag_sort;
            		tmpList[tmpSotr] = list[i];
            		// 检测清除临时id和sort
            		delete tmpList[tmpSotr].drag_id;
            		delete tmpList[tmpSotr].drag_sort;
            	}
            	return tmpList;
            },
            splice() {
            	let deleteIndex = arguments[0];
            	let deleteLength = arguments[1];
            	let len = arguments.length;
            	let waitPushList = [];
            	for (let i = 2; i < len; i++) {
            		var newRow = arguments[i]
            		newRow.drag_id = 'drag_id_' + this.genGuid();
            		newRow.drag_sort = deleteIndex + i - 2;
            		waitPushList.push(newRow);
            	}
            	let minDeleteSort = deleteIndex;
            	let maxDeleteSort = deleteLength > 0 ? deleteIndex + deleteLength - 1 : deleteIndex;
            	let offsetSort = waitPushList.length - deleteLength;
            	let deleteIndexArray = [];
            
            	for (let i = this.dragList.length - 1; i >= 0; i--) {
            		let row = this.dragList[i];
            		let rowSort = row.drag_sort;
            		// 跳过
            		if (rowSort < minDeleteSort) {
            			continue;
            		}
            		// 删除
            		if (deleteLength > 0 && rowSort >= minDeleteSort && rowSort <= maxDeleteSort) {
            			this.dragList.splice(i, 1);
            			continue;
            		}
            		if (offsetSort != 0 && rowSort >= maxDeleteSort) {
            			let newSort = rowSort + offsetSort;
            			this.dragList[i].drag_sort = newSort;
            
            		}
            	}
            	this.dragList.push(...waitPushList);
            	this.pushNewSort();
            
            	let list = JSON.parse(JSON.stringify(this.dragList));
            	let tmpList = this.getNowList();
            	return tmpList;
            },
            push() {
            	let len = arguments.length;
            	let waitPushList = [];
            	let startSotr = this.dragList.length;
            	for (let i = 0; i < len; i++) {
            		var newRow = arguments[i]
            		newRow.drag_id = 'drag_id_' + this.genGuid();
            		newRow.drag_sort = startSotr + i;
            		waitPushList.push(newRow);
            	}
            	this.dragList.push(...waitPushList);
            	this.pushNewSort();
            	let tmpList = this.getNowList();
            	return tmpList;
            },
            unshit() {
            	let len = arguments.length;
            	let waitPushList = [];
            	for (let i = 0; i < len; i++) {
            		var newRow = arguments[i]
            		newRow.drag_id = 'drag_id_' + this.genGuid();
            		newRow.drag_sort = i;
            		waitPushList.push(newRow);
            	}
            	for (let i = this.dragList.length - 1; i >= 0; i--) {
            		let row = this.dragList[i];
            		let rowSort = row.drag_sort;
            		let newSort = rowSort + len;
            		this.dragList[i].drag_sort = newSort;
            	}
            	this.dragList.push(...waitPushList);
            	this.pushNewSort();
            	let tmpList = this.getNowList();
            	return tmpList;
            },
            pushNewSort() {
            	let sortArray = [];
            	for (let i = 0, len = this.dragList.length; i < len; i++) {
            		sortArray.push(this.dragList[i].drag_sort);
            	}
            	this.pushWxsData('sortArray', sortArray);
            	this.pushWxsData('lastInitTime', (new Date()).valueOf());
            },
        },
    }
</script>

<style lang="scss" scoped>
    
    $row-background-color: #fff;
    $border-color: #c8c7cb;
    $shadow-color-moving: rgba(0, 0, 0, 0.2);
    
    .hcd-drag-sort {
        touch-action: pan-y;
        display: flex;
        width: 100%;
        flex-direction: column;
        position: relative;
        overflow: hidden;
        
        .scroll-view {
            box-sizing: border-box;
        }
        
        .row-box,
        .row-box-shadow {
            width: 100%;
            
            .drag-row,
            .drag-row-shadow {
                display: flex;
                flex-direction: row;
                align-items: center;
                width: 100%;
                border-bottom: 0.5px solid $border-color;
                box-sizing: border-box;
                
                &.move {
                    box-shadow: 0 0px 10px $shadow-color-moving;
                }
            }
            
            .drag-row-shadow {
                background-color: $row-background-color;
                
                &.move {
                    opacity: 0.8;
                    
                    view {
                        border-bottom-width: 0px;
                    }
                }
            }
            
            .drag-row {
                opacity: 1;
                background-color: $row-background-color;
                
                &.hide {
                    opacity: 0;
                }
                
                &.show {
                    opacity: 1;
                }
                
                &.ani {
                    transition: transform 0.2s;
                    -webkit-transition: transform 0.2s;
                }
            }
        }
        
        .row-box-shadow {
            position: absolute;
            z-index: 100;
            display: none;
            
            &.show {
                display: flex !important;
            }
            
            &.hide {
                display: none !important;
            }
        }
        
        .drag-list {
            display: flex;
            flex-direction: column;
            padding: 0rpx 0rpx;
        }
    }

</style>