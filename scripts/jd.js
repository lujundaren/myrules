/*
脚本引用https://raw.githubusercontent.com/RuCu6/QuanX/main/Scripts/jingdong.js
*/
// 2024-01-23 09:50

function filterJd(url, body) {
  if (!body) return {};

  try {
    const functionId = url.match(/[?&]functionId=([^&#]+)/)?.[1];
    if (!functionId) return {};

    const obj = JSON.parse(body);
    if (functionId === "deliverLayer" || functionId === "orderTrackBusiness") {
      // 物流页面
      if (obj?.bannerInfo) {
        // 收货时寄快递享八折 享受条件苛刻 故移除
        delete obj.bannerInfo;
      }
      if (obj?.floors?.length > 0) {
        // 运费八折
        obj.floors = obj.floors.filter((i) => !["banner", "jdDeliveryBanner"]?.includes(i?.mId));
      }
    } else if (functionId === "getTabHomeInfo") {
      // 新品页面
      if (obj?.result?.iconInfo) {
        // 新品页 悬浮动图
        delete obj.result.iconInfo;
      }
      if (obj?.result?.roofTop) {
        // 新品页 下拉二楼
        delete obj.result.roofTop;
      }
    } else if (functionId === "myOrderInfo") {
      // 订单页面
      if (obj?.floors?.length > 0) {
        let newFloors = [];
        for (let floor of obj.floors) {
          if (["plusFloor"]?.includes(floor?.mId)) {
            // plusFloor 开通会员推广
            continue;
          } else {
            if (floor?.mId === "virtualServiceCenter") {
              // 服务中心
              if (floor?.data?.virtualServiceCenters?.length > 0) {
                let newItems = [];
                for (let item of floor.data.virtualServiceCenters) {
                  if (item?.serviceList?.length > 0) {
                    let newCards = [];
                    for (let card of item.serviceList) {
                      if (card?.serviceTitle === "精选特惠") {
                        continue;
                      }
                      newCards.push(card);
                    }
                    item.serviceList = newCards;
                  }
                  newItems.push(item);
                }
                floor.data.virtualServiceCenters = newItems;
              }
            }
            if (floor?.mId === "customerServiceFloor") {
              // 客户服务
              if (floor?.data?.moreText) {
                // 点此获得更多服务
                delete floor.data.moreIcon;
                delete floor.data.moreIcon_dark;
                floor.data.moreText = " ";
              }
            }
            newFloors.push(floor);
          }
        }
        obj.floors = newFloors;
      }
    } else if (functionId === "personinfoBusiness") {
      // 个人页面
      if (obj?.floors?.length > 0) {
        let newFloors = [];
        for (let floor of obj.floors) {
          const items = [
            "bigSaleFloor", // 双十一
            // "iconToolFloor", // 底部工具栏
            // "keyToolsFloor", // 浏览记录
            "newBigSaleFloor", // 双十一
            // "newWalletIdFloor", // 我的钱包
            "newsFloor", // 京东快讯
            "noticeFloor", // 顶部横幅
            // "orderIdFloor", // 我的订单
            "recommendfloor" // 我的推荐
          ];
          if (items?.includes(floor?.mId)) {
            continue;
          } else {
            if (floor?.mId === "basefloorinfo") {
              // 弹窗
              if (floor?.data?.commonPopup) {
                delete floor.data.commonPopup;
              }
              // 弹窗
              if (floor?.data?.commonPopup_dynamic) {
                delete floor.data.commonPopup_dynamic;
              }
              // 底部会员续费横幅
              if (floor?.data?.commonTips?.length > 0) {
                floor.data.commonTips = [];
              }
              // 弹窗
              if (floor?.data?.commonWindows?.length > 0) {
                floor.data.commonWindows = [];
              }
              // 右下角动图
              if (floor?.data?.floatLayer) {
                delete floor.data.floatLayer;
              }
            } else if (floor?.mId === "userinfo") {
              // 个人页 顶部背景图
              // if (floor?.data?.bgImgInfo?.bgImg) {
              //   delete floor.data.bgImgInfo.bgImg;
              // }
              // 开通plus会员卡片
              if (floor?.data?.newPlusBlackCard) {
                delete floor.data.newPlusBlackCard;
              }
            }
            newFloors.push(floor);
          }
        }
        obj.floors = newFloors;
      }
    } else if (functionId === "start") {
      // 开屏广告
      if (obj?.images?.length > 0) {
        obj.images = [];
      }
      if (obj?.showTimesDaily) {
        obj.showTimesDaily = 0;
      }
    } else if (functionId === "welcomeHome") {
      // 首页配置
      if (obj?.floorList?.length > 0) {
        const delItems = [
          "bottomXview", // 底部悬浮通栏推广
          "float", // 悬浮推广小圆图
          "photoCeiling", // 顶部通栏动图推广
          // "recommend", // 为你推荐
          "topRotate", // 左上角logo
          "tabBarAtmosphere" // 底部悬浮通栏推广
        ];
        // 首页 图层列表
        obj.floorList = obj.floorList.filter((i) => !delItems?.includes(i?.type));
      }
    }

    return { body: JSON.stringify(obj) };
  } catch {
    return {};
  }
}

$done(filterJd($request.url, $response.body));
