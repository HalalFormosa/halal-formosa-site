/** "Article 3A - Academic Research" and "第 3A 條 - 學術研究" both become "article-3a". */
export const articleId = (title: string, index: number): string => {
  const number = /\d+[A-Z]?/.exec(title)?.[0];
  return number ? `article-${number.toLowerCase()}` : `section-${index + 1}`;
};
