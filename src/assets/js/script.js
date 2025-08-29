/* global $, jQuery */
var lnBtn = 1;
var SearchBtn = 1;
// window.onload = function() {

//     $(document).on(".tree>a").click(function(){
//         var submenu = $(this).next("ul");
//         if (submenu.is(":visible")) {
//             submenu.slideUp();
//         } else {
//             submenu.slideDown();
//         }
//     });

//     //서치박스
//     $(".btn-allsearch").click(function(){
//         if(SearchBtn == 1){
//             $(".search-box").addClass("open");
//             $(this).addClass("active");
//             SearchBtn = 0;
//         }else if(SearchBtn == 0){
//             $(".search-box").removeClass("open");
//             $(this).removeClass("active");
//             SearchBtn = 1;
//             }
//     });
// }

$(document).ready(function () {

    $(document).on('click', '.tree>a', function (e) {
        e.stopPropagation();
        var submenu = $(this).next("ul");
        if (submenu.is(":visible")) {
            // submenu.slideUp();
            submenu.slideDown();
        } else {
            submenu.slideUp();
            //submenu.slideDown();
        }
    });

    //서치박스
    $(document).on('click', '.btn-allsearch', function () {
        var windowHeight = $(".section-wrap").height();
        var topHeight = $(".search-wrap").height();

        if (SearchBtn == 1) {
            $(".search-box").addClass("open");
            $(this).addClass("active");
            SearchBtn = 0;
            $('.section-wrap').css({ 'height': (windowHeight - topHeight - 20) + 'px' });
        } else if (SearchBtn == 0) {
            $(".search-box").removeClass("open");
            $(this).removeClass("active");
            SearchBtn = 1;
            $('.section-wrap').css("height", "calc(100% - 85px)");
        }
    });

    //User
    // $(".btn-user").click(function () {
    $(document).on("click", ".btn-user", function () {
        $(".btn-user-detail").toggleClass('on');
    })

    // $(".btn-user-detail").mouseleave(
    $(document).on("mouseleave", ".btn-user-detail", function () {
            $(this).toggleClass('on');
        }
    )

    //언어선택
    // $(".ico-web").click(function () {
    $(document).on("click", ".ico-web", function () {
        $(".ico-web-detail").toggleClass('on');
    })
    // $(".ico-web-detail").mouseleave(
    $(document).on("mouseleave", ".ico-web-detail", function () {
            $(this).toggleClass('on');
        }
    )

    // $('.lnb-tab ul li').click(function () {
    $(document).on("click", '.lnb-tab ul li', function () {
        var tab_id = $(this).attr('data-tab');

        $('.lnb-tab ul li').removeClass('on');
        $('.tab-cont').removeClass('on');

        $(this).addClass('on');
        $("#" + tab_id).addClass('on');
    })

    //:::::::::::::::::::::lnb 스크립트
    // $(".btn-lnb-open").click(function(){
    $(document).on("click", ".btn-lnb-open", function () {
        if (lnBtn == 1) {//lnb메뉴가 닫혔있을때
            $(".btn-lnb-open").removeClass('on');
            $(".lnb-wrap").css("width", "50px").css("background-color", "#0E3570").css("min-width", "auto");
            $(".lnb-menu").css("display", "none");
            $(".lnb-tab ul").css("display", "block");
            $(".lnb-tab ul li").css("width", "100%").css("height", "50px").css("border-right", "0").css("border-bottom", "1px solid #879AB8");
            $(".lnb-tab-cont-wrap").css("display", "none");
            $(".lnb-mail").css("display", "none");
            $(".splitpanes__pane:first-child").css("min-width", "50px").css("width", "auto");
            $(".splitpanes__pane:last-child").attr("style", "width: calc(100% - 50px) !important");
            /*$(".container-wrap .container").css("width","calc(100% - 50px)");*/
            lnBtn = 0;
        } else if (lnBtn == 0) {
            $(".btn-lnb-open").addClass('on');
            $(".lnb-wrap").css("width", "auto").css("background-color", "#ffffff");
            $(".lnb-menu").css("display", "block");
            $(".lnb-tab ul").css("display", "flex");
            $(".lnb-tab ul li").css("width", "25%").css("height", "50px").css("border-right", "1px solid #879AB8").css("border-bottom", "0");
            $(".lnb-tab-cont-wrap").css("display", "block");
            $(".lnb-mail").css("display", "block");
            $(".splitpanes__pane:first-child").css("min-width", "240px");
            /*$(".container-wrap .container").css("width","calc(100% - 240px)");*/
            lnBtn = 1;
        }
    });
    // $(".lnb-tab ul li").click(function () {
    $(document).on("click", ".lnb-tab ul li", function () {
        if (lnBtn == 1) {//lnb메뉴가 닫혔있을때
            lnBtn = 0;
        } else if (lnBtn == 0) {
            $(".lnb-wrap").css("width", "auto").css("background-color", "#ffffff");
            $(".lnb-menu").css("display", "block");
            $(".lnb-tab ul").css("display", "flex");
            $(".lnb-tab ul li").css("width", "25%").css("height", "50px").css("border-right", "1px solid #879AB8").css("border-bottom", "0");
            $(".lnb-tab-cont-wrap").css("display", "block");
            $(".lnb-mail").css("display", "block");
            $(".splitpanes__pane:first-child").css("min-width", "240px");
            /*$(".container-wrap .container").css("width","calc(100% - 240px)");*/
            lnBtn = 1;
        }
    });

    /* Tree Menu */
    $(document).on('click', '.tree-menu ul.line a', function () {
        if ($(this).hasClass('active')) {
            $(this).removeClass('active')
        }
        else {
            $(this).addClass('active')
        }
    });
});

//:::::::::::::::::::::::::: LNB Menu
(function ($) {
    var lnbUI = {
        click: function (target, speed) {
            var _self = this,
                $target = $(target);
            _self.speed = speed || 300;
            //alert(_self);
            $target.each(function () {
                if (findChildren($(this))) {
                    return;
                }
            });

            $target.each(function () {
                if (findChildren($(this))) {
                    return;
                }
                $(this).addClass('no-bg');
            });

            function findChildren(obj) {
                return obj.find('> ul').length > 0;
            }

            $(document).on('click', '.lnb-menu a', function (e) {
                e.stopPropagation();
                var $this = $(this),
                    $depthTarget = $this.next(),
                    $siblings = $this.parent().siblings();

                $this.parent('li').find('ul li').removeClass('on');
                $siblings.removeClass('on');
                $siblings.find('ul').slideUp(250);

                if ($depthTarget.css('display') == 'none') {
                    _self.activeOn($this);
                    $depthTarget.slideDown(_self.speed);
                } else {
                    $depthTarget.slideUp(_self.speed);
                    _self.activeOff($this);
                }
            });

            $(".dep1 > li.active > a").parents('ul').show();
            $("li.active > a").parents('.dep1-1').addClass('on');
            $(".dep2 > li.active > a").parents("ul").show();
            $(".dep3 > li.active > a").parents("ul").show();
            $(".dep4 > li.active > a").parents("ul").show();

        },
        activeOff: function ($target) {
            $target.parent().removeClass('on');
        },
        activeOn: function ($target) {
            $target.parent().addClass('on');
        }
    }
    $(function () {
        lnbUI.click('.lnb-menu li', 300);
    });

}(jQuery));

//:::::::::::::::::::::::::: Tree Menu
(function ($) {
    var lnbUI = {
        click: function (target, speed) {
            var _self = this,
                $target = $(target);
            _self.speed = speed || 300;
            //alert(_self);
            $target.each(function () {
                if (findChildren($(this))) {
                    return;
                }
            });

            $target.each(function () {
                if (findChildren($(this))) {
                    return;
                }
                $(this).addClass('no-bg');
            });

            function findChildren(obj) {
                return obj.find('> ul').length > 0;
            }

            $(document).on('click', '.tree-menu-wrap li a', function (e) {
                e.stopPropagation();
                var $this = $(this),
                    $depthTarget = $this.closest('.tree-menu').children('ul.menu'),
                    $siblings = $this.closest('.tree-menu').children('ul.menu').siblings();

                $this.parent('li').find('ul li').removeClass('on');
                $siblings.removeClass('on');
                $siblings.find('ul').slideUp(250);

                if ($depthTarget.css('display') == 'none') {
                    _self.activeOn($this);
                    $depthTarget.slideDown(_self.speed);
                } else {
                    $depthTarget.slideUp(_self.speed);
                    _self.activeOff($this);
                }
            });

        },
        activeOff: function ($target) {
            $target.parent().removeClass('on');
        },
        activeOn: function ($target) {
            $target.parent().addClass('on');
        }
    }
    $(function () {
        lnbUI.click('.tree-menu-wrap li', 300);
    });

}(jQuery));
