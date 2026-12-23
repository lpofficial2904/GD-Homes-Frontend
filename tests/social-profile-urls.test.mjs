import {test} from 'node:test';
import assert from 'node:assert/strict';
import {socialProfileUrls} from '../lib/social-profile-urls.ts';
test('business schema excludes generic platform, login, share and malformed links',()=>{
 assert.deepEqual(socialProfileUrls(['https://instagram.com','https://www.facebook.com/','https://instagram.com/accounts/login','https://facebook.com/sharer.php?u=x','https://youtube.com/watch?v=x','https://linkedin.com/company/','javascript:alert(1)','https://user:pass@instagram.com/name','https://example.com/name']),[]);
});
test('business profile identities retain meaningful paths and required Facebook identifiers',()=>{
 assert.deepEqual(socialProfileUrls(['https://instagram.com/gdhomes/?utm_source=site#photos','https://youtube.com/@gdhomes','https://linkedin.com/company/gdhomes','https://facebook.com/profile.php?id=12345&tracking=yes']),['https://instagram.com/gdhomes/','https://youtube.com/@gdhomes','https://linkedin.com/company/gdhomes','https://facebook.com/profile.php?id=12345']);
 assert.deepEqual(socialProfileUrls(['https://facebook.com/profile.php','https://youtube.com/channel/']),[]);
});
