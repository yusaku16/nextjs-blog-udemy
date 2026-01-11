import path from "path";
import fs from "fs";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const postsDirectory = path.join(process.cwd(), "posts");

//mdファイルのデータを取り出す
export function getPostsData() {
    //配列としてpostsフォルダのファイル群を取得する
    const fileNames = fs.readdirSync(postsDirectory);
    const allPostsData = fileNames.map((fileName) => {
        //各ファイルの拡張子を取り除き、ファイル名を取得
        const id = fileName.replace(/\.md$/,"");

        //マークダウンファイルを文字列として読み取る
        const fullPath = path.join(postsDirectory, fileName);
        //ファイルの中身を文字列として（utf8）見る
        const fileContents = fs.readFileSync(fullPath,"utf8");
        //各ファイルのメタデータを取得
        const matterResult = matter(fileContents);

        //idとmetaデータを返す
        return {
            id,
            ...matterResult.data
        };
        })
    return allPostsData;
}

//getStaticPathでreturnで使うpathを取得する
export function getAllPostIds() {
    const fileNames = fs.readdirSync(postsDirectory);
    return fileNames.map((fileName) => {
        return {
            params: {
                id: fileName.replace(/\.md$/,"")
            },
        };
    });
}

//idに基づいてブログ投稿データを返す
export async function getPostData(id) {
    const fullPath = path.join(postsDirectory, `${id}.md`);
    const fileContent = fs.readFileSync(fullPath, "utf8")

    const matterResult = matter(fileContent);

    const blogContent = await remark()
    .use(html)
    .process(matterResult.content);

    const blogContentHTML = blogContent.toString();

    return {
        id,
        blogContentHTML,
        ...matterResult.data
    };
}