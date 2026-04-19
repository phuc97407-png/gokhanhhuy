export interface ProjectGalleryImage {
  url: string;
  caption: string;
}

export interface ProjectTimeline {
  phase: string;
  duration: string;
  description: string;
}

export interface ProjectSpec {
  label: string;
  value: string;
}

export interface ProjectShowcase {
  id: string;
  title: string;
  location: string;
  summary: string;
  image: string;
  /* Detail page fields */
  description: string;
  client: string;
  completedDate: string;
  area: string;
  style: string;
  budget: string;
  materials: string[];
  gallery: ProjectGalleryImage[];
  specs: ProjectSpec[];
  timeline: ProjectTimeline[];
  testimonial: {
    name: string;
    quote: string;
  };
  highlights: string[];
}

export const projectShowcase: ProjectShowcase[] = [
  {
    id: "biet-thu-indochine",
    title: "Biệt thự phong cách Indochine",
    location: "Quận 2, TP. Hồ Chí Minh",
    summary:
      "Thi công trọn bộ phòng khách, phòng ăn và tủ trang trí với gỗ óc chó nhập khẩu.",
    image:
      "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
    description:
      "Dự án biệt thự Indochine tại Quận 2 với diện tích nội thất hơn 220m², mang đậm phong cách Đông Dương kết hợp hiện đại. Toàn bộ nội thất phòng khách, phòng ăn, phòng ngủ master và khu vực cầu thang được gia công từ gỗ óc chó Bắc Mỹ nhập khẩu. Điểm nhấn là hệ tủ trưng bày phòng khách cao 3.2m với kính cường lực và đèn LED âm, cùng bộ bàn ăn 10 ghế mặt nguyên tấm.",
    client: "Gia đình anh Thành - chị Hương",
    completedDate: "Tháng 8/2025",
    area: "220 m²",
    style: "Indochine hiện đại",
    budget: "850 triệu - 1.2 tỷ VND",
    materials: [
      "Gỗ óc chó Bắc Mỹ (Walnut)",
      "Kính cường lực 10mm",
      "Sơn PU mờ cao cấp",
      "Phụ kiện Blum (Áo)",
      "Đèn LED Philips âm tủ",
    ],
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng khách - Tủ trưng bày gỗ óc chó",
      },
      {
        url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng ăn - Bàn ăn nguyên tấm 10 ghế",
      },
      {
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        caption: "Tổng quan không gian tầng 1",
      },
      {
        url: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng ngủ master - Giường và tủ đầu giường",
      },
      {
        url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        caption: "Khu cầu thang - Vách ốp gỗ và tay vịn",
      },
      {
        url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
        caption: "Chi tiết hoàn thiện - Kệ trang trí",
      },
    ],
    specs: [
      { label: "Diện tích thi công", value: "220 m²" },
      { label: "Số phòng", value: "5 phòng chính" },
      { label: "Thời gian hoàn thiện", value: "4.5 tháng" },
      { label: "Loại gỗ chính", value: "Óc chó Bắc Mỹ" },
      { label: "Phong cách", value: "Indochine hiện đại" },
      { label: "Bảo hành", value: "36 tháng kết cấu" },
    ],
    timeline: [
      {
        phase: "Khảo sát & thiết kế",
        duration: "3 tuần",
        description:
          "Đo đạc thực tế, lên bản vẽ 3D, chốt chất liệu và phối cảnh với gia chủ.",
      },
      {
        phase: "Sản xuất tại xưởng",
        duration: "8 tuần",
        description:
          "Gia công CNC, lắp ráp, kiểm tra lần 1 tại xưởng trước khi vận chuyển.",
      },
      {
        phase: "Vận chuyển & lắp đặt",
        duration: "2 tuần",
        description:
          "Vận chuyển an toàn, lắp đặt từng module và canh chỉnh theo không gian thực.",
      },
      {
        phase: "Hoàn thiện & nghiệm thu",
        duration: "1 tuần",
        description:
          "Sơn chỉnh lần cuối, vệ sinh công trình, nghiệm thu 2 bước và bàn giao.",
      },
    ],
    testimonial: {
      name: "Anh Thành - Chủ biệt thự",
      quote:
        "Đội ngũ Gỗ Khánh Huy làm việc rất chuyên nghiệp, từ khâu tư vấn đến lắp đặt. Sản phẩm giao thực tế còn đẹp hơn bản 3D. Đặc biệt ấn tượng với tủ trưng bày phòng khách, ai đến chơi cũng khen.",
    },
    highlights: [
      "Tủ trưng bày cao 3.2m với kính cường lực và đèn LED âm",
      "Bàn ăn nguyên tấm gỗ óc chó dài 2.8m cho 10 người",
      "Vách ốp cầu thang kết hợp kệ sách tạo điểm nhấn",
      "Hệ tủ quần áo phòng master âm tường tiết kiệm không gian",
      "Toàn bộ phụ kiện Blum nhập khẩu Áo, bảo hành 10 năm",
    ],
  },
  {
    id: "nha-pho-hien-dai",
    title: "Nhà phố 3 tầng hiện đại",
    location: "Quận 7, TP. Hồ Chí Minh",
    summary:
      "Tối ưu không gian bằng hệ tủ âm tường, giường hộp và bàn ăn mở rộng 8 ghế.",
    image:
      "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1200&q=80",
    description:
      "Dự án nhà phố hiện đại 3 tầng tại khu Phú Mỹ Hưng, Quận 7 với thách thức lớn nhất là tối ưu diện tích trong không gian 85m² mỗi tầng. Giải pháp là sử dụng hệ tủ âm tường thông minh, giường hộp có ngăn chứa, và bàn ăn mở rộng từ 4 lên 8 ghế. Gỗ sồi Mỹ được chọn làm chất liệu chính vì vân đẹp, nhẹ và phù hợp phong cách hiện đại.",
    client: "Anh Minh - Chị Lan",
    completedDate: "Tháng 11/2025",
    area: "85 m² × 3 tầng",
    style: "Hiện đại tối giản",
    budget: "450 - 650 triệu VND",
    materials: [
      "Gỗ sồi Mỹ (White Oak)",
      "MDF chống ẩm phủ Melamine",
      "Ray trượt giảm chấn Hettich",
      "Sơn PU bóng mờ",
      "Bản lề giảm chấn Blum",
    ],
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng khách - Kệ TV và tủ trưng bày",
      },
      {
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng ăn - Bàn ăn mở rộng 8 ghế",
      },
      {
        url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
        caption: "Phòng ngủ - Giường hộp có ngăn chứa",
      },
      {
        url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        caption: "Tủ quần áo âm tường phòng con",
      },
      {
        url: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
        caption: "Bếp - Tủ bếp trên dưới gỗ sồi",
      },
    ],
    specs: [
      { label: "Diện tích mỗi tầng", value: "85 m²" },
      { label: "Số tầng", value: "3 tầng" },
      { label: "Thời gian hoàn thiện", value: "3.5 tháng" },
      { label: "Loại gỗ chính", value: "Sồi Mỹ" },
      { label: "Phong cách", value: "Hiện đại tối giản" },
      { label: "Bảo hành", value: "24 tháng kết cấu" },
    ],
    timeline: [
      {
        phase: "Khảo sát & thiết kế",
        duration: "2 tuần",
        description:
          "Đo đạc chi tiết 3 tầng, thiết kế 3D từng phòng, chốt vật liệu.",
      },
      {
        phase: "Sản xuất tại xưởng",
        duration: "6 tuần",
        description:
          "Gia công module theo kích thước chính xác, kiểm tra lắp thử tại xưởng.",
      },
      {
        phase: "Lắp đặt tầng 1-2",
        duration: "2 tuần",
        description:
          "Lắp đặt tủ bếp, phòng khách, phòng ăn và phòng ngủ tầng 2.",
      },
      {
        phase: "Lắp đặt tầng 3 & hoàn thiện",
        duration: "1.5 tuần",
        description:
          "Hoàn thiện tầng 3, sơn chỉnh, vệ sinh và nghiệm thu bàn giao.",
      },
    ],
    testimonial: {
      name: "Anh Minh - Chủ nhà",
      quote:
        "Nhà mình nhỏ nên rất lo không gian bị chật. Nhưng đội Gỗ Khánh Huy thiết kế tủ âm tường và giường hộp rất khéo, giờ nhà gọn gàng mà vẫn đủ chỗ để đồ. Bàn ăn mở rộng là ý tưởng tuyệt vời, ngày thường 4 người, cuối tuần mở ra đủ 8 người.",
    },
    highlights: [
      "Bàn ăn thông minh mở rộng từ 4 lên 8 chỗ ngồi",
      "Giường hộp hydraulic với 3 ngăn chứa lớn bên dưới",
      "Tủ âm tường phòng ngủ sâu 60cm, tiết kiệm 30% diện tích",
      "Tủ bếp trên dưới kết hợp kệ gia vị xoay 360°",
      "Ray trượt giảm chấn Hettich cho mọi ngăn kéo",
    ],
  },
  {
    id: "showroom-noi-that",
    title: "Showroom nội thất cao cấp",
    location: "Thủ Đức, TP. Hồ Chí Minh",
    summary:
      "Gia công quầy trưng bày, vách ốp và bàn tiếp khách với tiêu chuẩn hoàn thiện cấp showroom.",
    image:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    description:
      "Dự án gia công nội thất cho showroom trưng bày sản phẩm cao cấp tại Thủ Đức. Yêu cầu chất lượng hoàn thiện cấp showroom quốc tế: bề mặt sơn không tì vết, ghép mối chính xác ±0.5mm, và hệ thống chiếu sáng âm tích hợp. Toàn bộ quầy trưng bày, vách ốp trang trí, bàn tiếp khách VIP và kệ sản phẩm được gia công từ gỗ gõ đỏ và veneer óc chó.",
    client: "Công ty TNHH Nội thất Hoàng Gia",
    completedDate: "Tháng 3/2026",
    area: "350 m²",
    style: "Luxury showroom",
    budget: "1.5 - 2 tỷ VND",
    materials: [
      "Gỗ gõ đỏ tự nhiên",
      "Veneer óc chó dán ép",
      "Đá marble nhân tạo",
      "Kính cường lực mờ",
      "Hệ thống LED strip Osram",
      "Sơn PU piano finish",
    ],
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
        caption: "Tổng quan showroom - Khu trưng bày chính",
      },
      {
        url: "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
        caption: "Quầy tiếp khách VIP - Mặt đá marble",
      },
      {
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        caption: "Vách ốp trang trí khu vực trung tâm",
      },
      {
        url: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80",
        caption: "Kệ trưng bày sản phẩm - Gỗ gõ đỏ",
      },
      {
        url: "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1200&q=80",
        caption: "Khu vực bàn tư vấn khách hàng",
      },
      {
        url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        caption: "Chi tiết hoàn thiện - Ghép mối chính xác",
      },
    ],
    specs: [
      { label: "Diện tích showroom", value: "350 m²" },
      { label: "Số khu trưng bày", value: "8 khu vực" },
      { label: "Thời gian hoàn thiện", value: "6 tháng" },
      { label: "Loại gỗ chính", value: "Gõ đỏ + Veneer óc chó" },
      { label: "Tiêu chuẩn", value: "Showroom quốc tế" },
      { label: "Bảo hành", value: "36 tháng toàn bộ" },
    ],
    timeline: [
      {
        phase: "Tư vấn & thiết kế showroom",
        duration: "4 tuần",
        description:
          "Phối hợp với kiến trúc sư thiết kế layout, flow khách hàng và hệ thống trưng bày.",
      },
      {
        phase: "Sản xuất đợt 1 - Vách ốp & quầy",
        duration: "6 tuần",
        description:
          "Gia công vách ốp trang trí, quầy tiếp khách VIP và kệ trưng bày chính.",
      },
      {
        phase: "Sản xuất đợt 2 - Bàn & phụ kiện",
        duration: "4 tuần",
        description:
          "Gia công bàn tư vấn, kệ sản phẩm phụ và các chi tiết trang trí.",
      },
      {
        phase: "Lắp đặt & tích hợp ánh sáng",
        duration: "3 tuần",
        description:
          "Lắp đặt tại showroom, tích hợp hệ thống LED strip và canh chỉnh ánh sáng.",
      },
      {
        phase: "Hoàn thiện & nghiệm thu",
        duration: "1 tuần",
        description:
          "Kiểm tra chất lượng bề mặt, ghép mối, và nghiệm thu theo tiêu chuẩn showroom.",
      },
    ],
    testimonial: {
      name: "Chị Ngọc - Giám đốc Hoàng Gia Furniture",
      quote:
        "Chúng tôi yêu cầu tiêu chuẩn rất cao cho showroom - hoàn thiện cấp piano finish, ghép mối không thấy đường nối. Gỗ Khánh Huy đáp ứng được hoàn toàn, thậm chí còn đề xuất thêm hệ thống LED âm rất tinh tế. Showroom sau khi hoàn thiện nhận được rất nhiều phản hồi tích cực từ khách hàng.",
    },
    highlights: [
      "Hoàn thiện piano finish - bề mặt sơn không tì vết",
      "Ghép mối chính xác ±0.5mm theo tiêu chuẩn showroom quốc tế",
      "Hệ thống LED strip Osram tích hợp trong kệ và vách ốp",
      "Quầy VIP mặt đá marble kết hợp chân gỗ gõ đỏ nguyên khối",
      "8 khu trưng bày với layout tối ưu flow khách hàng",
      "Vách ốp trang trí veneer óc chó dập vân book-match",
    ],
  },
];

export function getProjectById(id: string): ProjectShowcase | undefined {
  return projectShowcase.find((p) => p.id === id);
}
