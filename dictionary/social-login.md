---
name: 간편 로그인
en: Social Login
aliases: [소셜 로그인, 외부 계정 로그인]
looks: 다른 서비스의 계정으로 들어가는 버튼 묶음
group: 입력·선택
---
## 쓸 때

- 비밀번호를 새로 만들지 않고 이미 쓰는 계정으로 가입하고 들어오게 할 때

## 쓰지 말 때

- 둘러보기만 해도 되는 화면을 로그인으로 막는 것 → 저장처럼 꼭 필요할 때 묻는다
- 제공하는 곳을 다섯 이상 늘어놓는 것 → 많이 쓰는 두세 곳만 남긴다

## 움직임

- 누른 버튼만 [버튼 로딩](button-loading.md)으로 바뀌고 나머지는 잠시 막는다

## 접근성

- 로고만 두지 않고 "OO로 계속하기"처럼 글자를 적는다
- 취소하거나 실패하고 돌아오면 이유를 버튼 위에 `role="alert"`로 적는다

## 비슷한 것과의 차이

- 일반 버튼은 우리 색을 쓰지만, 간편 로그인 버튼은 각 회사가 정한 로고, 색, 글을 따른다

## 모양

- 각 회사의 지침을 따른다: [카카오](https://developers.kakao.com/docs/ko/kakaologin/design-guide), [네이버](https://developers.naver.com/docs/login/bi/bi.md), [구글](https://developers.google.com/identity/branding-guidelines), [애플](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple). 로고의 색과 비율은 바꾸지 않는다
- 버튼의 크기를 모두 같게 한다. 구글은 다른 로그인 버튼보다 눈에 덜 띄지 않게 하라고 정한다
- 지난번에 쓴 계정에 "지난번에 사용"을 붙인다. 다른 계정으로 들어와 새로 가입되는 일을 줄인다
