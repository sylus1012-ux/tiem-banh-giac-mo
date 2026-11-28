export interface HorrorIdeaPrompt {
  id: string;
  icon: string;
  title: string;
  atmosphereTag: string;
  setting: string;
  prompt: string;
  clueHook: string;
}

export const HORROR_DETECTIVE_IDEAS: HorrorIdeaPrompt[] = [
  {
    id: 'horror-idea-midnight-doll-tea',
    icon: '🪆',
    title: 'Bữa Tiệc Trà Của Búp Bê Sứ Khâu Miệng Lúc 03:33 Sáng',
    atmosphereTag: 'Kinh dị Búp Bê · Hầm Lò Nướng Cổ',
    setting: 'Căn hầm gạch đỏ khóa kín bên dưới lò nướng Tiệm Bánh Giấc Mơ',
    prompt:
      'Đúng 03:33 sáng, tiếng sứ va vào nhau lanh canh vọng lên từ ống thông gió tầng hầm. Khi mở cửa hầm, bốn con búp bê sứ kích thước bằng người thật đang ngồi quanh bàn tiệc trà đỏ thẫm — nhưng con búp bê thứ tư có làn da ấm nóng và đeo chiếc nhẫn bạc của vị khách vừa mất tích mười phút trước.',
    clueHook: 'Sợi chỉ đỏ khâu trên môi búp bê được tẩm mùi hương nước hoa độc quyền của một người vẫn đang đứng trong sảnh tiệc.',
  },
  {
    id: 'horror-idea-blood-moon-reflection',
    icon: '🪞',
    title: 'Hình Phản Chiếu Cầm Dao Trong Tấm Gương Cổ Hành Lang',
    atmosphereTag: 'Tâm linh Gương Cổ · Song Song',
    setting: 'Hành lang gương pha lê tầng áp mái đêm Huyết Nguyệt',
    prompt:
      'Mọi vị khách đi ngang qua tấm gương cổ bọc đồng đen đều thấy bóng mình chậm hơn thực tại đúng ba giây. Riêng khi nghi phạm bước qua, hình phản chiếu trong gương không hề bước tiếp mà quay mặt ra ngoài, nở nụ cười rợn tóc gáy với con dao găm đẫm máu trên tay.',
    clueHook: 'Vết máu chỉ xuất hiện ở thế giới bên trong gương và nhỏ giọt đúng vào vị trí giấu bản di chúc bị đánh cắp.',
  },
  {
    id: 'horror-idea-belladonna-earl-grey',
    icon: '🧪',
    title: 'Giọt Huyết Thanh Belladonna Trong Tách Trà Bá Tước',
    atmosphereTag: 'Trinh thám Độc Dược · Phòng Khép Kín',
    setting: 'Phòng trà kính khóa trái từ bên trong giữa cơn bão đêm',
    prompt:
      'Nạn nhân gục xuống bên bàn cờ vua khi tách trà Bá Tước vẫn còn bốc khói hương cam bergamot. Căn phòng khóa kín từ bên trong, không một dấu chân trên thảm nhung trắng, nhưng dưới ánh đèn cực tím, một dòng chữ cầu cứu bằng máu huỳnh quang hiện lên ngay dưới đáy tách sứ.',
    clueHook: 'Độc tố chỉ kích hoạt khi tiếp xúc với viên đường phèn tím được một người duy nhất trong bữa tiệc tự tay gắp mời.',
  },
  {
    id: 'horror-idea-vhs-shadow-0333',
    icon: '📼',
    title: 'Khung Hình Thứ Mười Ba Trên Cuộn Băng VHS Rỉ Máu',
    atmosphereTag: 'Found Footage · Nhiễu Sóng Đêm',
    setting: 'Phòng lưu trữ băng giám sát tầng hầm',
    prompt:
      'Cuộn băng VHS thu lại đêm án mạng luôn bị nhiễu trắng đúng vào lúc 03:33 sáng. Khi tua chậm từng khung hình đến giây thứ mười ba, một bóng người cao lêu nghêu không có ngũ quan hiện ra ngay sát sau gáy nhân chứng — dù lúc đó căn phòng hoàn toàn trống rỗng.',
    clueHook: 'Chiếc đồng hồ đeo tay phản chiếu trong mắt bóng đen chỉ đúng thời điểm một người có bằng chứng ngoại phạm giả.',
  },
  {
    id: 'horror-idea-masquerade-doppelganger',
    icon: '🎭',
    title: 'Kẻ Nhân Bản Không Bóng Đổ Trong Đêm Vũ Hội Mặt Nạ',
    atmosphereTag: 'Kinh dị Doppelgänger · Giả Mạo',
    setting: 'Đại sảnh đèn chùm nến đỏ của Vũ Hội Mặt Nạ Huyết Nguyệt',
    prompt:
      'Giữa tiếng đàn violon réo rắt, có hai người đeo cùng một chiếc mặt nạ sứ trắng bước vào sảnh tiệc với giọng nói và trang phục giống hệt nhau. Nhưng dưới ánh đèn chùm, một trong hai kẻ đó hoàn toàn không có bóng đổ dưới sàn đá cẩm thạch và nhiệt độ cơ thể lạnh ở mức không độ.',
    clueHook: 'Thực thể nhân bản sao chép được mọi ký ức, ngoại trừ vết sẹo ẩn dưới lớp găng tay nhung bên trái.',
  },
  {
    id: 'horror-idea-rotary-phone-dead',
    icon: '☎️',
    title: 'Cuộc Gọi Cầu Cứu Từ Chiếc Điện Thoại Đã Cắt Dây',
    atmosphereTag: 'Ám Ảnh Âm Thanh · Giải Mã Morse',
    setting: 'Văn phòng thám tử nhung đỏ lúc nửa đêm mưa tầm tã',
    prompt:
      'Chiếc điện thoại quay số cổ điển đã bị cắt đứt dây đồng từ mười năm trước bỗng đổ chuông chói tai giữa đêm mưa. Khi nhấc ống nghe lên, đầu dây bên kia là tiếng thở khò khè lạnh buốt xen lẫn tiếng móng tay cào vào nắp quan tài gỗ theo nhịp tín hiệu Morse.',
    clueHook: 'Chuỗi tín hiệu Morse đánh vần chính xác tọa độ căn phòng bí mật nằm sau kệ sách số mười ba.',
  },
  {
    id: 'horror-idea-red-velvet-bone-box',
    icon: '🧁',
    title: 'Chiếc Bánh Nhung Đỏ & Hộp Nhạc Dây Cót Tự Xoay',
    atmosphereTag: 'Gothic Horror · Vật Phẩm Nguyền Rủa',
    setting: 'Tủ kính trưng bày bánh cổ vào giờ giới nghiêm',
    prompt:
      'Mỗi khi chiếc hộp nhạc bạc tự động xoay ngược chiều kim đồng hồ và ngân lên giai điệu ru ngủ lệch tông, lớp kem đỏ trên chiếc bánh Red Velvet lại rỉ ra một vật thể lạ. Khi rạch lớp cốt bánh ra, bên trong là chiếc chìa khóa đồng khắc tên người tiếp theo sẽ biến mất.',
    clueHook: 'Trục bánh răng của hộp nhạc bị kẹt bởi một sợi tơ bạc lấy từ chiếc áo choàng của vị khách danh dự.',
  },
  {
    id: 'horror-idea-endless-corridor-room13',
    icon: '🚪',
    title: 'Vòng Lặp Thời Gian Ở Hành Lang Căn Phòng Số Mười Ba',
    atmosphereTag: 'Không Gian Dị Thường · Escape Room',
    setting: 'Dãy hành lang khách sạn cổ chỉ có mười hai phòng trên bản thiết kế',
    prompt:
      'Trên bản vẽ kiến trúc của tòa dinh thự chỉ có mười hai căn phòng, nhưng cứ đúng nửa đêm, một cánh cửa gỗ mục rỉ nước đỏ mang biển số mười ba lại xuất hiện ở cuối hành lang. Bất kỳ ai bước qua cánh cửa đó đều quay trở lại đúng năm phút trước khi vụ án mạng xảy ra.',
    clueHook: 'Để thoát khỏi vòng lặp, thám tử phải tìm ra kẻ đã cố tình vặn ngược kim đồng hồ quả quýt tại hiện trường.',
  },
  {
    id: 'horror-idea-invisible-blood-diary',
    icon: '📖',
    title: 'Cuốn Nhật Ký Da Đen & Dòng Chữ Hiện Lên Dưới Lửa Nến',
    atmosphereTag: 'Mật Mã Cổ Ngữ · Tâm Lý Tội Phạm',
    setting: 'Thư viện cổ ngập mùi sáp ong cháy và giấy mục',
    prompt:
      'Tại hiện trường chỉ còn sót lại một cuốn sổ bìa da đen với toàn bộ các trang giấy trắng tinh. Chỉ khi đưa ngọn nến sáp đen hơ nóng bên dưới từng trang giấy, những dòng nhật ký viết bằng mực tàng hình mới dần chuyển sang màu đỏ sẫm, kể lại tường tận kế hoạch của kẻ thủ ác.',
    clueHook: 'Nét chữ nghiêng đặc trưng ở trang cuối cùng trùng khớp với chữ ký trên sổ điểm danh của một người thân cận.',
  },
  {
    id: 'horror-idea-evp-radio-666',
    icon: '📻',
    title: 'Lời Thì Thầm Của Nhân Chứng Đã Khuất Trên Tần Số 66.6 MHz',
    atmosphereTag: 'Sóng Âm Giới · Siêu Nhiên Trinh Thám',
    setting: 'Căn gác xép phủ bụi trong đêm sương mù dày đặc',
    prompt:
      'Chiếc radio đèn chân không cũ kỹ tự động bật sáng khi kim đồng hồ chạm mốc không giờ. Giữa tiếng nhiễu sóng trắng rợn người ở tần số 66.6 MHz, giọng nói run rẩy của nạn nhân vang lên rõ mồn một, đọc từng chữ cái tên kẻ đã đẩy mình xuống cầu thang xoắn.',
    clueHook: 'Trong đoạn băng thu âm EVP có lẫn tiếng chuông bạc chỉ gắn trên cổ áo của một nhân vật duy nhất.',
  },
  {
    id: 'horror-idea-five-black-candles',
    icon: '🕯️',
    title: 'Nghi Thức Năm Ngọn Nến Đen & Bóng Người Thứ Sáu',
    atmosphereTag: 'Nghi Thức Cấm · Huyền Bí Rùng Rợn',
    setting: 'Căn phòng tròn không cửa sổ với bàn đá khắc ngôi sao năm cánh',
    prompt:
      'Năm người tham gia buổi cầu hồn ngồi quanh năm ngọn nến đen để hỏi về tung tích viên hồng ngọc bị đánh cắp. Khi ngọn nến thứ năm vừa bùng lên ánh lửa xanh ma trơi, trên bức tường đá phía sau lại hiện lên tới sáu cái bóng — và cái bóng thứ sáu đang chỉ thẳng vào cổ áo một người.',
    clueHook: 'Người bị cái bóng thứ sáu chỉ điểm đang giấu viên hồng ngọc nhuốm máu bên trong lớp lót chiếc đồng hồ bỏ túi.',
  },
  {
    id: 'horror-idea-weeping-portrait',
    icon: '🖼️',
    title: 'Bức Chân Dung Sơn Dầu Khóc Ra Máu Đỏ Mỗi Đêm Mưa',
    atmosphereTag: 'Bí Ẩn Lâu Đài Cổ · Lời Nguyền Gia Tộc',
    setting: 'Phòng trưng bày tranh sơn dầu của Lâu Đài Kẹo Đen',
    prompt:
      'Bức họa vị tiểu thư chủ nhân đời đầu của tòa lâu đài bỗng nhiên chảy hai hàng lệ đỏ thẫm xuống khung gỗ sồi mỗi khi trời đổ mưa lớn. Khi dùng dao cạo lớp sơn dầu vừa bong tróc nơi khóe mắt bức tranh, một bức mật thư cầu cứu từ hai mươi năm trước lộ ra.',
    clueHook: 'Đôi mắt của bức tranh thực chất là hai lỗ nhìn trộm thông thẳng vào lối đi bí mật trong tường.',
  },
  {
    id: 'horror-idea-polygraph-heartbeat',
    icon: '⛓️',
    title: 'Căn Phòng Thẩm Vấn Kính Một Chiều & Nhịp Tim Không Đập',
    atmosphereTag: 'Thẩm Vấn Tâm Lý · Dị Thường Sinh Học',
    setting: 'Phòng thẩm vấn ngầm cách âm dưới ánh đèn huỳnh quang lạnh lẽo',
    prompt:
      'Nghi phạm ngồi đối diện tấm kính một chiều với nụ cười điềm tĩnh đến đáng sợ, trả lời trôi chảy mọi câu hỏi hóc búa về đêm án mạng. Nhưng trên màn hình máy đo nói dối, chỉ số nhịp tim của kẻ đó đột ngột vọt lên 180 nhịp/phút rồi rơi thẳng về con số 0 tròn trĩnh dù hắn vẫn đang mỉm cười.',
    clueHook: 'Kẻ đang ngồi trên ghế thẩm vấn đã dùng thuốc hạ nhịp tim giả chết để tráo đổi thân phận với nạn nhân.',
  },
  {
    id: 'horror-idea-glass-greenhouse-thorns',
    icon: '🥀',
    title: 'Bông Hồng Đen Hút Máu Trong Nhà Kính Sương Mù',
    atmosphereTag: 'Thực Vật Kỳ Dị · Án Mạng Khép Kín',
    setting: 'Nhà kính trồng hoa hồng cổ khóa chặt giữa đêm trăng máu',
    prompt:
      'Giữa nhà kính ngập hương hoa nồng nặc đến ngạt thở, bụi hoa hồng trắng đột ngột nở rộ thành màu đỏ sẫm như nhung máu chỉ sau một đêm. Dưới gốc hoa là chiếc găng tay lụa của kẻ mất tích cùng một chiếc kéo cắt cành bằng bạc khắc gia huy bí mật.',
    clueHook: 'Phấn hoa hồng đêm chỉ bám lên loại vải nhung cao cấp mà hung thủ mặc khi lẻn vào nhà kính qua cửa mái.',
  },
  {
    id: 'horror-idea-wax-museum-statue',
    icon: '🗿',
    title: 'Tượng Sáp Thứ Mười Bảy Biết Chớp Mắt Trong Đêm Khuya',
    atmosphereTag: 'Kinh Dị Tượng Sáp · Sát Nhân Ẩn Mình',
    setting: 'Bảo tàng tượng sáp cổ điển sau giờ đóng cửa',
    prompt:
      'Bộ sưu tập của bảo tàng vốn chỉ có đúng mười sáu bức tượng sáp mô phỏng các nhân vật lịch sử. Thế nhưng đêm nay, người gác đêm đếm được tới mười bảy bức tượng — và bức tượng thứ mười bảy mặc bộ lễ phục của vị khách quý vừa biến mất, đôi mắt vẫn khẽ liếc nhìn theo từng bước chân.',
    clueHook: 'Vết sáp nóng chảy rơi dưới gót giày của kẻ thủ ác dẫn thẳng tới lò nấu sáp phía sau bức màn nhung.',
  },
  {
    id: 'horror-idea-accomplice-confession',
    icon: '🩸',
    title: 'Giao Ước Đồng Lõa Dưới Ánh Nến: Đốt Hồ Sơ Hay Phán Quyết?',
    atmosphereTag: 'Dark Romance · Kết Cục Đa Nhánh',
    setting: 'Phòng làm việc riêng của Chủ Tiệm lúc bình minh chưa kịp ló dạng',
    prompt:
      'Sau khi mọi sợi chỉ đỏ trên bảng suy luận đều dẫn về một cái tên duy nhất, hung thủ không hề bỏ trốn mà nhẹ nhàng bước ra từ bóng tối sau rèm nhung. Kẻ đó đặt lên bàn anh chiếc bật lửa bạc cùng tập hồ sơ duy nhất có thể kết tội mình, khẽ thì thầm hỏi anh sẽ chọn Công Lý hay giữ em lại mãi mãi.',
    clueHook: 'Một quyết định đốt cháy tập hồ sơ sẽ mở ra lời thú tội thầm kín và khế ước bóng đêm chỉ dành riêng cho Chủ Tiệm.',
  },
];
