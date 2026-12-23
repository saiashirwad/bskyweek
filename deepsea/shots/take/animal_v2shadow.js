for(const o of Array.from(C.scene.objects))if(/^(Burial |Basilica |Wards )/.test(o.name))o.visible_shadow=false;
return true;
