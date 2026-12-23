const av=D.libraries.load(params.root+'/concepts/avenue_video.blend'),well=D.libraries.load(params.root+'/shots/well/scene.blend');
return {avenue:av.meshes.filter(s=>/warden|Orb|Road|Gate|Column|Tower|Beyond|Seabed/.test(s)),avenueobs:av.objects.filter(s=>/Warden|Orb|Road|Gate|Beyond|Lamp/.test(s)),well:well.objects.filter(s=>/Warden|Orb|Lamp|Bay|Street|Piers/.test(s))};
