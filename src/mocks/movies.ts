import type { Movie } from '@/types/movie'

// 示例数据：按 public/images 中的文件编号替换片名、简介和评分。
export const movies: Movie[] = [
  {
    id: 1,
    title: '星际穿越',
    cover: '/images/1.jpg',
    description: '一支探险队穿越虫洞，为人类寻找新的家园。',
    rating: 9.4,
  },
  {
    id: 2,
    title: '千与千寻',
    cover: '/images/2.jpg',
    description: '千寻误入神灵的世界，开始寻找救回父母的办法。',
    rating: 9.3,
  },
  {
    id: 3,
    title: '加勒比海盗：黑珍珠号的诅咒',
    cover: '/images/3.jpg',
    description: '铁匠与海盗船长联手，追赶一艘被诅咒的海盗船。',
    rating: 8.8,
  },
  {
    id: 4,
    title: '盗梦空间',
    cover: '/images/4.jpg',
    description: '一支潜入梦境的团队接到了一项特殊委托。',
    rating: 9.2,
  },
  {
    id: 5,
    title: '机器人总动员',
    cover: '/images/5.jpg',
    description: '一台清扫机器人的生活因一位太空访客而改变。',
    rating: 9.1,
  },
]
