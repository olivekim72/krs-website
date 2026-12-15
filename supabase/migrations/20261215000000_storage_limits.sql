-- 아직 실행하지 않았다. 소장 확인 뒤 Supabase SQL Editor 에서 실행한다.
-- 1) 안 쓰는 story-images 버킷에 가입자 아무나 올리지 못하게 막는다
drop policy if exists "story images authed upload" on storage.objects;
-- 2) 공개 자료 버킷의 파일 크기를 서버에서도 15MB 로 제한한다
update storage.buckets set file_size_limit = 15728640 where id = 'site-content';
