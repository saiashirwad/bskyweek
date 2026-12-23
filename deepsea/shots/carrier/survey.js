const out={};
for(const name of ['kelp','warden2_a','leviathan','vessel']){
 if(name==='leviathan')continue;
 const a=D.libraries.load(params.root+'/assets/'+name+'.blend');out[name]=a.objects;
}
return out;
