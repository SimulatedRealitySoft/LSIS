(function(){
  'use strict';

  const $ = id => document.getElementById(id);
  const preview = $('preview');
  const previewCtx = preview.getContext('2d', { alpha:true });
  const inputIds = ['angle','length','opacity','shadowColor','padding','background'];

  let sourceImage = null;
  let sourceUrl = null;
  let originalWidth = 0;
  let originalHeight = 0;
  let renderQueued = false;
  let renderVersion = 0;
  
  const aboutModal = document.getElementById('aboutModal');

  M.Modal.init(aboutModal, {
    dismissible: true,
    opacity: 0.5,
    inDuration: 200,
    outDuration: 150
  });

  function updateLabels(){
    $('angleVal').textContent = $('angle').value + '°';
    $('lengthVal').textContent = $('length').value + ' px';
    $('opacityVal').textContent = $('opacity').value + '%';
    $('paddingVal').textContent = $('padding').value + ' px';
  }

  /*
   * Build the result in a specific resolution.
   * scale=1 generates the PNG at the original resolution.
   * The preview uses a reduced scale to optimize changes.
   */
  function buildResult(scale){
    const angle = Number($('angle').value) * Math.PI / 180;
    const length = Number($('length').value) * scale;
    const padding = Number($('padding').value) * scale;
    const opacity = Number($('opacity').value) / 100;
    const color = $('shadowColor').value;

    const imageW = Math.max(1, Math.round(originalWidth * scale));
    const imageH = Math.max(1, Math.round(originalHeight * scale));
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;

    const left = Math.min(0, dx);
    const top = Math.min(0, dy);
    const right = Math.max(0, dx);
    const bottom = Math.max(0, dy);

    const outW = Math.max(1, Math.ceil(imageW + right - left + padding * 2));
    const outH = Math.max(1, Math.ceil(imageH + bottom - top + padding * 2));
    const imageX = padding - left;
    const imageY = padding - top;

    // Security limit to prevent browser crashes with huge files.
    if(outW * outH > 50000000){
      throw new Error('The resulting image is too large to be processed in the browser.');
    }

    const result = document.createElement('canvas');
    result.width = outW;
    result.height = outH;
    const rctx = result.getContext('2d', { alpha:true });

    const background = $('background').value;
    if(background !== 'transparent'){
      rctx.fillStyle = background === 'white' ? '#ffffff' : '#000000';
      rctx.fillRect(0, 0, outW, outH);
    }

    // Alpha mask of the image, colored with a single solid color.
    const mask = document.createElement('canvas');
    mask.width = imageW;
    mask.height = imageH;
    const mctx = mask.getContext('2d', { alpha:true });
    mctx.drawImage(sourceImage, 0, 0, imageW, imageH);
    mctx.globalCompositeOperation = 'source-in';
    mctx.fillStyle = color;
    mctx.fillRect(0, 0, imageW, imageH);
    mctx.globalCompositeOperation = 'source-over';

    if(length > 0 && opacity > 0){
      const shadow = document.createElement('canvas');
      shadow.width = outW;
      shadow.height = outH;
      const sctx = shadow.getContext('2d', { alpha:true });

      const steps = Math.max(1, Math.ceil(length));
      for(let i = 1; i <= steps; i++){
        const t = i / steps;
        sctx.drawImage(mask, imageX + dx * t, imageY + dy * t);
      }

      rctx.save();
      rctx.globalAlpha = opacity;
      rctx.drawImage(shadow, 0, 0);
      rctx.restore();
    }

    // The original image is drawn on top of the extrusion.
    rctx.drawImage(sourceImage, imageX, imageY, imageW, imageH);
    return result;
  }

  function renderPreview(){
    renderQueued = false;
    if(!sourceImage) return;

    const version = ++renderVersion;
    const scale = Math.min(1, 1050 / Math.max(originalWidth, originalHeight));

    try{
      const result = buildResult(scale);
      if(version !== renderVersion) return;

      preview.width = result.width;
      preview.height = result.height;
      previewCtx.clearRect(0, 0, preview.width, preview.height);
      previewCtx.drawImage(result, 0, 0);
      preview.hidden = false;
      $('empty').hidden = true;
      $('imageInfo').textContent = originalWidth + ' × ' + originalHeight + ' px';
      $('status').textContent = scale < 1
        ? 'Optimized preview (' + Math.round(scale * 100) + '%). The PNG is exported at original resolution.'
        : 'Preview of original resolution.';
      $('exportBtn').disabled = false;
    }catch(error){
      $('status').textContent = error.message;
    }
  }

  function scheduleRender(){
    updateLabels();
    if(renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(renderPreview);
  }

  $('fileInput').addEventListener('change', function(event){
    const file = event.target.files && event.target.files[0];
    if(!file) return;
    if(!file.type.startsWith('image/')){
      alert('Select a valid image file.');
      return;
    }

    if(sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = URL.createObjectURL(file);

    const image = new Image();
    image.onload = function(){
      sourceImage = image;
      originalWidth = image.naturalWidth;
      originalHeight = image.naturalHeight;
      renderVersion++;
      scheduleRender();
    };
    image.onerror = function(){
      alert('This image could not be opened.');
    };
    image.src = sourceUrl;
  });

  inputIds.forEach(function(id){
    $(id).addEventListener('input', scheduleRender);
    $(id).addEventListener('change', scheduleRender);
  });

  $('resetBtn').addEventListener('click', function(){
    $('angle').value = 45;
    $('length').value = 350;
    $('opacity').value = 77;
    $('shadowColor').value = '#000000';
    $('padding').value = 30;
    $('background').value = 'transparent';
    scheduleRender();
  });

  $('exportBtn').addEventListener('click', function(){
    if(!sourceImage) return;

    const button = $('exportBtn');
    button.disabled = true;
    $('exportText').textContent = 'Processing…';
    $('status').textContent = 'Generating PNG at original resolution…';

    // The browser is allowed to paint the state before heavy processing.
    requestAnimationFrame(function(){
      try{
        const fullResult = buildResult(1);
        fullResult.toBlob(function(blob){
          if(!blob){
            $('status').textContent = 'The PNG could not be generated.';
            button.disabled = false;
            $('exportText').textContent = 'Export';
            return;
          }

          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'long-shadow.png';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);

          $('status').textContent = 'PNG exported to ' + fullResult.width + ' × ' + fullResult.height + ' px.';
          button.disabled = false;
          $('exportText').textContent = 'Export';
        }, 'image/png');
      }catch(error){
        $('status').textContent = error.message;
        button.disabled = false;
        $('exportText').textContent = 'Export';
      }
    });
  });

  updateLabels();

  // Drawable
  const drawer = $('drawer');
  const scrim = $('drawerScrim');
  function setDrawer(open){
    drawer.classList.toggle('open', open);
    scrim.classList.toggle('visible', open);
    drawer.setAttribute('aria-hidden', String(!open));
    $('menuBtn').setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
  }
  $('menuBtn').addEventListener('click', function(){ setDrawer(!drawer.classList.contains('open')); });

  // Popup menu
  const popupMenu = $('popupMenu');
  const moreBtn = $('moreBtn');
  function setPopup(open){
    popupMenu.classList.toggle('open', open);
    moreBtn.setAttribute('aria-expanded', String(open));
  }
  moreBtn.addEventListener('click', function(e){
    e.stopPropagation();
    setPopup(!popupMenu.classList.contains('open'));
  });
  popupMenu.addEventListener('click', function(){ setPopup(false); });
  document.addEventListener('click', function(e){
    if(!popupMenu.contains(e.target) && !moreBtn.contains(e.target)) setPopup(false);
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') setPopup(false); });
  scrim.addEventListener('click', function(){ setDrawer(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') setDrawer(false); });
  drawer.querySelectorAll('[data-drawer-action]').forEach(function(item){
    item.addEventListener('click', function(){
      setDrawer(false);
      const action = item.getAttribute('data-drawer-action');
      if(action === 'editor') document.querySelector('.workspace').scrollIntoView({behavior:'smooth'});
      if(action === 'upload') $('fileInput').click();
      if(action === 'settings') $('angle').focus();
      if(action === 'about'){
        M.Modal.getInstance(aboutModal).open();
      };
    });
  });
})();
