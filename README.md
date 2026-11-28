# React × Spring Boot Todo App

React(TypeScript)のフロントエンドと、Spring Boot の REST API で作った Todo アプリです。
1つのリポジトリに `frontend/` と `backend/` を置いています。

| | 技術 |
|---|---|
| frontend | React / React Router 6 / TypeScript / Create React App |
| backend | Spring Boot 3.2 / Java 17 / Spring Data JPA / MySQL |

## API(backend)

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/task/getAll` | 一覧 |
| GET | `/task/get/{id}` | 1件取得 |
| POST | `/task/add` | 作成 |
| PUT | `/task/update/{id}` | 更新 |
| DELETE | `/task/delete/{id}` | 削除 |

## 起動方法

MySQL に `springboot_react` データベースを作り、接続情報を
`backend/src/main/resources/application.properties` に合わせてください。

```bash
# backend(http://localhost:8080)
cd backend
./mvnw spring-boot:run

# frontend(http://localhost:3000)
cd frontend
npm install
npm start
```

## 履歴について

もとは `-Frontend` / `-Backend` の別リポジトリを submodule でまとめていました。
`git subtree` で取り込んでいるため、分かれていた期間のコミット履歴もこのリポジトリに残っています。
