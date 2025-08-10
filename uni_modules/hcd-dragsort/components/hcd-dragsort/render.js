var scrollTop = {};
var sortList = [];
var isMove = false;
var touchTimer = null;

var allConfig = {};
var config = {};

var shadowRowBoxView = null;
var shadowRowView = null;
var currentRowView = null;
var rowSort = 0;
var sorting = false;

var lastCommand = "";

var oldOffset = null;

function setScrollTop(guid) {
    if (typeof scrollTop[guid] == "undefined") {
        scrollTop[guid] = 0;
    }
}

/**
 * 初始化数据
 * @param {Object} state
 * @param {Object} instance
 */
function initData(state, instance) {
    
    var dataView = instance.selectComponent("#dataView");
    var viewData = dataView.getDataset();
    
    config = allConfig[viewData.guid];
    
    setScrollTop(config.guid);
    state.initScrollTop = scrollTop[config.guid];
}

function getRowSort(findId) {
    for (var i = 0; i < sortList[config.guid].length; i++) {
        if (sortList[config.guid][i].id == findId) {
            currentRowView = sortList[config.guid][i].rowView;
            return sortList[config.guid][i].lastSort;
        }
    }
}

function longpress(event, instance) {
    if (config.longTouch) {
        isMove = true;
        moveRow(instance, 0);
    }
}

function moveRow(instance, moveY) {
    var state = instance.getState();
    
    // 显示shadowRowBox
    shadowRowBoxView.removeClass("hide");
    shadowRowBoxView.hasClass("show") || shadowRowBoxView.addClass("show");
    // 移动shadowRowBox里面的shadowRow
    shadowRowView.setStyle({
        'transform': 'translate3d(0,' + moveY + 'px,10px)',
        '-webkit-transform': 'translate3d(0,' + moveY + 'px,10px)'
    });
    // 隐藏列表对应行
    currentRowView.removeClass('show');
    currentRowView.hasClass('hide') || currentRowView.addClass('hide');
    currentRowView.removeClass('ani');
    var listClientY = state.shadowRowTop + moveY + config.rowHeight / 2;
    var tmpScrollListTop = scrollTop[config.guid];
    
    // 拖拽至边缘滚动视图
    var callMethodData = {
        guid: config.guid,
        command: listClientY < config.listHeight * 0.2 ? "up" : listClientY > config.listHeight * 0.8 ? "down" : "stop",
        scrollTop: tmpScrollListTop
    };
    // 把滚动指令发送给逻辑层
    if (lastCommand != callMethodData.command) {
        lastCommand = callMethodData.command;
        config.autoScroll && instance.callMethod("pageScroll", callMethodData);
    }
    
    var moveOffset = moveY + scrollTop[config.guid] - state.initScrollTop;
    var offset = calcOffset(rowSort, moveOffset);
    if (offset <= 2 || offset >= config.listLength - 2) {
        callMethodData.command = "stop";
    }
    // 为减少卡顿，微信小程序端，在滚动视图期间不进行列表位置交换
    if (config.autoScroll && (!config.isAppH5) && callMethodData.command != "stop") {
        return;
    }
    oldOffset = oldOffset == null ? rowSort : oldOffset;
    if (offset < 0 || offset >= config.listLength) {
        return;
    }
    if (offset == oldOffset) {
        return;
    }
    
    oldOffset = offset;
    state.offset = offset;
    // 触发change事件，交换列表位置
    instance.callMethod("change", {
        index: rowSort,
        moveTo: state.offset
    });
    for (var i = 0; i < sortList[config.guid].length; i++) {
        var sort = sortList[config.guid][i].lastSort;
        var newSort = sortList[config.guid][i].newSort;
        if ((sort >= offset && sort <= rowSort) || (sort <= offset && sort >= rowSort)) {
            if (sort == rowSort) {
                newSort = offset;
            } else {
                newSort = sort < rowSort ? sort + 1 : sort - 1;
            }
        } else {
            newSort = sort;
        }
        if (sortList[config.guid][i].newSort == newSort) {
            continue;
        }
        sortList[config.guid][i].newSort = newSort;
        var translateY = (sortList[config.guid][i].newSort - sortList[config.guid][i].sort) * 100;
        
        // 执行交换动画
        sortList[config.guid][i].rowView.hasClass('ani') || sortList[config.guid][i].rowView.addClass('ani');
        sortList[config.guid][i].rowView.setStyle({
            'transform': 'translate3d(0,' + translateY + '%,0)',
            '-webkit-transform': 'translate3d(0,' + translateY + '%,0)'
        });
    }
    triggerFeedbackGenerator(instance);
}

function calcOffset(initSort, moveY) {
    var offset = initSort + parseInt(moveY / config.rowHeight);
    var rest = moveY % config.rowHeight;
    if (rest > 0) {
        offset = offset + (rest / config.rowHeight >= 0.6 ? 1 : 0);
        if (offset < oldOffset) {
            offset = rest / config.rowHeight <= 0.4 ? offset : oldOffset;
        }
    } else {
        offset = offset + (rest / config.rowHeight <= -0.6 ? -1 : 0);
        if (offset > oldOffset) {
            offset = rest / config.rowHeight >= -0.4 ? offset : oldOffset;
        }
    }
    return offset;
}

function resetRowStyle() {
    currentRowView.removeClass("hide");
    currentRowView.hasClass("show") || currentRowView.addClass("show");
}

function resetShadowRowStyle() {
    shadowRowBoxView.removeClass("show");
    shadowRowBoxView.addClass("hide");
    shadowRowBoxView.setStyle({});
    shadowRowView.removeClass("move");
}


/**
 * 触感反馈
 * @param {Object} instance
 */
function triggerFeedbackGenerator(instance) {
    if (!config.feedbackGenerator) {
        return;
    }
    instance.callMethod("vibrate");
}

/**
 * 更新guid对应的排序列表
 * @param {Object} guid
 * @param {Object} instance
 * @param {Object} sortArray
 */
function updateSortList(guid, instance, sortArray) {
    
    sortList[guid] = [];
    var pageSortList = instance.selectAllComponents(".drag-row");
    for (var i = 0; i < pageSortList.length; i++) {
        var data = pageSortList[i].getDataset();
        var tmpRow = {
            id: data.id,
            sort: i,
            lastSort: parseInt(data.sort),
            newSort: i,
            rowView: pageSortList[i]
        };
        if (sortArray.length > 0) {
            tmpRow.lastSort = sortArray[i];
            tmpRow.newSort = tmpRow.lastSort;
        }
        sortList[guid].push(tmpRow);
        var translateY = (tmpRow.lastSort - tmpRow.sort) * 100;
        tmpRow.rowView.setStyle({
            "transform": "translate3d(0," + translateY + "%,0)",
            "-webkit-transform": "translate3d(0," + translateY + "%,0)"
        });
    }
}

export default {
    /**
     * @param {Object} event
     * @param {Object} instance
     */
    scroll(event, instance) {
        var dataView = instance.selectComponent('#dataView');
        var viewData = dataView.getDataset();
        setScrollTop(viewData.guid);
        scrollTop[viewData.guid] = event.detail.scrollTop;
    },
    /**
     * 接受传递过来的数据
     * @param {Object} e
     * @param {Object} state
     * @param {Object} instance
     */
    receiveData(e, state, instance) {
        if (typeof e === "undefined") {
            return;
        }
        
        var data = JSON.parse(e);
        var tmpConfig = {};
        var hasGuid = false;
        var sortArray = [];
        for (var i = 0; i < data.length; i++) {
            var arr = data[i];
            switch (arr[0]) {
                case "sortArray":
                    sortArray = arr[1];
                    break;
                default:
                    if (arr[0] == "guid") {
                        hasGuid = true;
                    }
                    tmpConfig[arr[0]] = arr[1];
                    break;
            }
        }
        if (!hasGuid) {
            return;
        }
        var isUpdateList = false;
        if (typeof allConfig[tmpConfig.guid] === "undefined"
            || typeof allConfig[tmpConfig.guid].lastInitTime === "undefined"
            || allConfig[tmpConfig.guid].lastInitTime != tmpConfig.lastInitTime) {
            isUpdateList = true;
        }
        allConfig[tmpConfig.guid] = tmpConfig;
        if (isUpdateList) {
            updateSortList(tmpConfig.guid, instance, sortArray);
        }
    },
    /**
     * 开始触摸操作
     * @param {Object} event
     * @param {Object} instance
     */
    touchstart(event, instance) {
        if (sorting) {
            return;
        }
        sorting = true;
        
        // 兼容setTimeout
        if (typeof setTimeout === "undefined" && typeof instance.setTimeout != "undefined") {
            setTimeout = instance.setTimeout;
            clearTimeout = instance.clearTimeout;
        }
        
        isMove = false;
        var rowData = event.instance.getDataset();
        var state = instance.getState();
        if (event.touches.length == 1) {
            state.point = event.touches[0];
            
            state.islongTap = true;
            state.rowData = rowData;
            // 读取数据
            initData(state, instance);
        }
        
        // 获取行高
        var rowStyle = event.instance.getComputedStyle(["height"]);
        config.rowHeight = parseFloat(rowStyle.height);
        
        rowSort = getRowSort(rowData.id);
        var shadowRowTop = rowSort * config.rowHeight;
        shadowRowTop = shadowRowTop - scrollTop[config.guid];
        // 加载shadowRow数据
        instance.callMethod("loadShadowRow", {
            rowSort: rowSort
        });
        state.shadowRowTop = shadowRowTop;
        // 设置shadowRowBoxView的初始位置
        shadowRowBoxView = instance.selectComponent("#shadowRowBox");
        shadowRowBoxView.setStyle({
            "top": shadowRowTop + "px"
        })
        shadowRowView = instance.selectComponent("#shadowRow");
        shadowRowView.hasClass("move") || shadowRowView.addClass("move");
        
        // 长按事件
        if (config.longTouch) {
            touchTimer && clearTimeout(touchTimer);
            touchTimer = setTimeout(function() {
                longpress(event, instance);
            }, config.longTouchTime);
        }
    },
    /**
     * 开始滑动操作
     * @param {Object} event
     * @param {Object} instance
     */
    touchmove(event, instance) {
        var state = instance.getState();
        var rowData = event.instance.getDataset();
        var movePoint = event.touches[0];
        var initPoint = state.point;
        var moveY = movePoint.pageY - initPoint.pageY;
        if (config.longTouch) {
            if (Math.abs(moveY) > 10) {
                clearTimeout(touchTimer);
            }
            if (!isMove) {
                return;
            }
        }
        moveRow(instance, moveY);
        // 阻止滚动页面
        if (event.preventDefault) {
            event.preventDefault();
        }
        return false;
    },
    /**
     * 结束触摸操作
     * @param {Object} event
     * @param {Object} instance
     */
    touchend(event, instance) {
        if (config.longTouch) {
            clearTimeout(touchTimer);
        }
        if (lastCommand != "stop") {
            lastCommand = "stop";
            config.autoScroll && instance.callMethod("pageScroll", {
                'guid': config.guid,
                'command': "stop"
            });
        }
        var state = instance.getState();
        // 把隐藏的行重新显示
        resetRowStyle();
        // 隐藏ShadowRow
        resetShadowRowStyle();
        if (typeof state.offset !== "undefined" && rowSort != state.offset && state.offset != null) {
            var sortArray = [];
            for (var i = 0; i < sortList[config.guid].length; i++) {
                sortList[config.guid][i].lastSort = sortList[config.guid][i].newSort;
                sortArray.push(sortList[config.guid][i].newSort);
                sortList[config.guid][i].rowView.removeClass('ani');
            }
            instance.callMethod("sort", {
                index: rowSort,
                offset: state.offset,
                sortArray: sortArray
            });
        } else {
            sorting = false;
            return false;
        }
        
        state.offset = null;
        oldOffset = null;
        sorting = false;
        triggerFeedbackGenerator(instance);
        return false;
    }
}