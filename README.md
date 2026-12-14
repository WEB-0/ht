# Linkdrop

HTML 파일을 미리 보고, 웹 브라우저에서 짧은 주소를 만들어 공유할 수 있습니다. 받는 사람은 로그인할 필요가 없습니다.

[웹 편집기](https://web-0.github.io/ht/) · [예제 링크](https://web-0.github.io/ht/?id=lqWXQJliJW) · [공개 문서 목록](https://github.com/WEB-0/ht/tree/links/p)

## 브라우저에서 링크 만들기

1. WEB-0 계정 소유자는 [웹 편집기](https://web-0.github.io/ht/)를 직접 열고 **GitHub 연결**을 누릅니다.
2. [GitHub 토큰 설정](https://github.com/settings/personal-access-tokens/new?name=Linkdrop%20ht&target_name=WEB-0&contents=write&expires_in=7)에서 **Only select repositories**를 선택하고 **WEB-0/ht** 하나만 지정합니다. **Contents** 권한은 **Read and write**로 설정합니다. 링크의 기본 유효 기간은 7일입니다.
3. 생성한 세분화된 토큰을 본인이 관리하는 편집기의 **GitHub 연결** 창에만 입력합니다. 다른 사람에게 보내거나 HTML, URL, 저장소, 채팅에 붙여 넣지 마세요.
4. HTML을 붙여 넣거나 UTF-8 파일을 선택합니다. 미리보기에서 동작을 확인하려면 직접 작성한 파일에 한해 **JS 실행**을 켜세요.
5. **짧은 링크 만들기 → 공개 저장 → 링크 복사**를 누릅니다. 이미 저장한 내용이면 기존 링크가 열립니다.

토큰은 이 탭의 메모리에만 보관하며 브라우저가 GitHub API에 직접 인증합니다. 새로고침하거나 탭을 닫거나 연결을 끊으면 다시 입력해야 합니다. 토큰 자체는 [GitHub 설정](https://github.com/settings/personal-access-tokens)에서 폐기할 수 있습니다. 토큰을 사용하지 않으려면 게시 창의 **GitHub에서 직접 저장하기** 안내를 따르세요.

## 지원 범위와 공개 설정

- 한 파일의 크기는 최대 768 KiB입니다. 이미지와 글꼴은 데이터 URL로, 스타일과 JavaScript는 문서 안에 포함하세요.
- 게시한 짧은 링크의 문서는 별도 출처로 격리된 프레임에서 실행됩니다. 문서 안의 위치 이동, 내장 스크립트, 텍스트 파일 내려받기를 지원합니다. 외부 HTTPS 링크는 사용자 확인 후 새 탭에서 엽니다. 외부 리소스 로딩, 폼 전송, 상위 페이지 직접 접근은 차단합니다. 예전 압축 주소로 전달한 HTML에서는 문서의 자체 스크립트를 실행하지 않습니다.
- 웹사이트 코드는 main 브랜치, 공유한 원문은 links 브랜치의 p 폴더에 있습니다. 주소는 UTF-8 본문의 SHA-256 해시를 Base64URL로 표현한 앞 10자로 결정합니다. 문서를 수정하면 기존 링크는 유지되고 새 주소가 생깁니다.
- 누구나 파일 목록과 원문, 커밋 이력을 볼 수 있습니다. 개인정보, 비밀번호, 인증 토큰을 게시하지 마세요. 파일을 지워도 이전 커밋에는 남습니다.

## 선택 사항

기존 Mac 편집기도 사용할 수 있습니다. Node.js 22 이상과 GitHub CLI가 준비된 Mac에서 저장소를 내려받아 Linkdrop.command를 실행하면 됩니다. 웹 편집기에서 게시할 때는 이 프로그램이 필요하지 않습니다.
