// A Pages-generated commit is metadata, not a product-version or save migration.
export function readBuildIdentity(value,expected){
 if(value?.schema!==1||typeof value.commit!=='string'||!/^[0-9a-f]{40}$/.test(value.commit))throw Error('Invalid published build identity');
 if(expected!==undefined&&value.commit!==expected)throw Error('Published build identity differs from expected commit');
 return value.commit;
}
