export interface HomeBannerSlide {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
}

export const APPEARANCE_STORAGE_KEYS = {
  primaryColor: "admin.primaryColor",
  homeBanners: "admin.homeBanners",
} as const;

export const defaultHomeBanners: HomeBannerSlide[] = [
  {
    id: "banner-1",
    title: "Bàn ghế gỗ gõ đỏ đẳng cấp showroom",
    subtitle: "Bộ sưu tập phòng khách cao cấp",
    imageUrl:
      "https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=1800&q=80",
  },
  {
    id: "banner-2",
    title: "Tủ bếp gỗ tự nhiên hoàn thiện tại xưởng",
    subtitle: "Từ thiết kế đến gia công tại một nơi",
    imageUrl:
      "https://images.unsplash.com/photo-1617098901411-8f0b7f4d7d0f?auto=format&fit=crop&w=1800&q=80",
  },
  {
    id: "banner-3",
    title: "Nội thất phòng ngủ theo kích thước riêng",
    subtitle: "Tối ưu không gian và vân gỗ thật",
    imageUrl:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1800&q=80",
  },
];
