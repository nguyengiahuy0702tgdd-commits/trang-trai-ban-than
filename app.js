// Cài game thành ứng dụng (PWA): có biểu tượng riêng, mở trong cửa sổ riêng, chơi một mình được cả khi mất mạng
(function(){
  if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
  var deferred=null,btn=document.getElementById('installBtn');
  var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;if(btn&&!standalone)btn.style.display=''});
  if(btn)btn.onclick=function(){
    if(deferred){deferred.prompt();deferred.userChoice.finally(function(){deferred=null;btn.style.display='none'});return}
    var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    alert(ios?'Trên iPhone/iPad: bấm nút Chia sẻ (ô vuông có mũi tên) rồi chọn "Thêm vào MH chính".':'Trên Edge/Chrome: bấm biểu tượng "Cài đặt ứng dụng" ở cuối thanh địa chỉ, hoặc menu ⋯ → Ứng dụng → Cài đặt trang này dưới dạng ứng dụng.');
  };
  // iPhone/iPad không có nút cài tự động: vẫn hiện nút để hướng dẫn
  if(btn&&!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent))btn.style.display='';
  addEventListener('appinstalled',function(){if(btn)btn.style.display='none'});
})();
