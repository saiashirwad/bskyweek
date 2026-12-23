await ba.session.reset({width:1920,height:1080,fps:24});
return [await ba.session.info({}), ...['sleeper','vessel'].map(k=>D.libraries.load(params.root+'/assets/'+k+'.blend').objects)]
