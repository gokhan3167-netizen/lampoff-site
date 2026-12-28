/* Test başvurusu: e-posta konusu seçilen uygulamayı söyler. Gönderim site.js'te. */
(function(){var f=document.querySelector('#test .yform');if(!f)return;var u=f.elements.urun,k=f.elements._subject;
function yaz(){k.value=u.value+' test başvurusu ('+f.elements.dil.value+')'}
u.addEventListener('change',yaz);yaz()})();
