export type HorrorIdeaGroup = 'classic' | 'haunted-0333' | 'creepy-cute';

export interface HorrorIdeaPrompt {
  id: string;
  icon: string;
  title: string;
  atmosphereTag: string;
  group?: HorrorIdeaGroup;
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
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
    group: 'classic',
    setting: 'Phòng làm việc riêng của Chủ Tiệm lúc bình minh chưa kịp ló dạng',
    prompt:
      'Sau khi mọi sợi chỉ đỏ trên bảng suy luận đều dẫn về một cái tên duy nhất, hung thủ không hề bỏ trốn mà nhẹ nhàng bước ra từ bóng tối sau rèm nhung. Kẻ đó đặt lên bàn anh chiếc bật lửa bạc cùng tập hồ sơ duy nhất có thể kết tội mình, khẽ thì thầm hỏi anh sẽ chọn Công Lý hay giữ em lại mãi mãi.',
    clueHook: 'Một quyết định đốt cháy tập hồ sơ sẽ mở ra lời thú tội thầm kín và khế ước bóng đêm chỉ dành riêng cho Chủ Tiệm.',
  },

  // ===========================================================================
  // +18 IDEA KINH DỊ & MA ÁM RỢN TÓC GÁY 03:33 (TRỢ LÝ KẸO NGỌT BỔ SUNG)
  // ===========================================================================
  {
    id: 'horror-idea-17-elevator-minus13',
    icon: '🛗',
    title: 'Thang Máy Tầng Âm (-13) Lúc 03:33 Sáng',
    atmosphereTag: 'Nghi Thức Thang Máy · Tầng Âm -13',
    group: 'haunted-0333',
    setting: 'Thang máy đồng cổ cuối hành lang Tiệm Bánh Giấc Mơ lúc 03:33',
    prompt:
      'Khi bấm lần lượt các tầng 4 - 2 - 6 - 10 - 5 sau nửa đêm, bảng điện tử thang máy đột ngột chuyển sang chữ "-13" đỏ rực. Mỗi tầng dừng lại, qua ô cửa kính mờ đều có một bóng người đứng quay lưng — quy tắc duy nhất để sống sót là tuyệt đối không được nhìn thẳng vào mắt kẻ bước vào ở tầng thứ 9.',
    clueHook: 'Trên sàn thang máy tầng -13 có đánh rơi chiếc thẻ nhân viên ca đêm của người đã mất tích 3 năm trước.',
  },
  {
    id: 'horror-idea-18-attic-cassette',
    icon: '📼',
    title: 'Cuộn Băng Cassette Thu Âm Tiếng Bước Chân Trên Gác Xép',
    atmosphereTag: 'Ám Ảnh Thính Giác · Gác Xép Khóa Kín',
    group: 'haunted-0333',
    setting: 'Căn gác xép gỗ thông bị đóng đinh kín lối lên từ mười năm trước',
    prompt:
      'Mỗi đêm mưa, cuộn băng cassette đặt trên bàn lại tự quay và phát ra tiếng bước chân đi qua đi lại trên trần gỗ. Người nghe phải đếm chính xác số bước chân trước khi tiếng băng rè dừng hẳn — bởi nếu đếm sai dù chỉ một bước, tiếng gõ cửa sẽ vang lên ngay sát sau lưng.',
    clueHook: 'Số bước chân trên băng ghép lại đúng bằng mã số két sắt giấu bản di chúc dưới tấm ván sàn số 7.',
  },
  {
    id: 'horror-idea-19-forbidden-freezer',
    icon: '🧊',
    title: 'Tủ Lạnh Bảo Quản Nguyên Liệu Cấm Ngăn Cuối Cùng',
    atmosphereTag: 'Kinh Dị Kho Lạnh · Huyết Mứt',
    group: 'haunted-0333',
    setting: 'Kho lạnh âm 18 độ bị quấn dây xích sắt ở cuối khu bếp',
    prompt:
      'Ngăn đá cuối cùng luôn bị khóa bằng ba vòng xích rỉ sét và dán bùa niêm phong. Khi ổ khóa bị cạy mở lúc nửa đêm, giữa làn khói lạnh buốt là mười hai lọ mứt dâu đỏ thẫm vẫn đang co bóp và đập thình thịch đều đặn như những trái tim còn sống.',
    clueHook: 'Nhãn dán dưới đáy lọ mứt thứ 13 ghi ngày sản xuất trùng khớp với đêm vị khách quý biến mất.',
  },
  {
    id: 'horror-idea-20-backstage-mirror',
    icon: '🪞',
    title: 'Tấm Gương Thay Đồ Phòng Hậu Trường Không Chịu Bước Theo',
    atmosphereTag: 'Thực Thể Trong Gương · Hậu Trường',
    group: 'haunted-0333',
    setting: 'Phòng thay đồ phủ rèm nhung tím phía sau sân khấu tiệm bánh',
    prompt:
      'Sau khi lau sạch lớp hơi nước mờ đục trên tấm gương soi toàn thân, nhân chứng bàng hoàng nhận ra hình phản chiếu bên trong vẫn đứng bất động và nở nụ cười rạng rỡ — dù người bên ngoài đã lùi lại ba bước về phía cửa ra vào.',
    clueHook: 'Bàn tay của cái bóng trong gương đang chỉ thẳng vào vết nứt trên tường nơi giấu hung khí.',
  },
  {
    id: 'horror-idea-21-deceased-receipts',
    icon: '🧾',
    title: 'Bản Danh Sách Khách Đặt Bánh Đã Khuất Lúc 00:00',
    atmosphereTag: 'Đơn Hàng Âm Giới · Máy Thu Ngân Cổ',
    group: 'haunted-0333',
    setting: 'Quầy thu ngân gỗ sồi lúc đồng hồ điểm đúng 12 tiếng chuông đêm',
    prompt:
      'Dù máy thu ngân đã ngắt điện hoàn toàn, cứ đúng 00:00 lại tự động in ra những tờ hóa đơn đặt bánh kem từ 30 năm trước. Tất cả tên người nhận trên hóa đơn đều thuộc về những người đã khuất, kèm địa chỉ giao hàng chỉ thẳng tới khu mộ cổ sau đồi sương mù.',
    clueHook: 'Chữ ký xác nhận trên tờ hóa đơn cuối cùng lại thuộc về một người vẫn đang làm việc trong tiệm hôm nay.',
  },
  {
    id: 'horror-idea-22-blinking-porcelain-doll',
    icon: '🪆',
    title: 'Con Búp Bê Sứ Đổi Chỗ Mỗi Lần Đèn Chập Chờn',
    atmosphereTag: 'Búp Bê Sống · Áp Lực Không Gian',
    group: 'haunted-0333',
    setting: 'Kệ trưng bày cổ vật dưới ánh đèn chùm chập chờn trong đêm giông',
    prompt:
      'Mỗi khi bóng đèn điện trong phòng tắt phụt đi một giây vì sấm chớp, con búp bê sứ mặc váy ren đen trên kệ cao lại đổi tư thế và nhích gần về phía bàn làm việc của anh thêm một bước. Đến lần chớp đèn thứ năm, chiếc ghế gỗ trên kệ đã hoàn toàn trống không.',
    clueHook: 'Dưới lớp đế giày sứ của con búp bê có dính vết bột mì trộn lân tinh dẫn tới cửa hầm bí mật.',
  },
  {
    id: 'horror-idea-23-radio-444mhz',
    icon: '📻',
    title: 'Đài Phát Thanh Tần Số Ma Ám 44.4 MHz Đêm Mưa',
    atmosphereTag: 'Giải Mã Tần Số · Tiếng Vọng Quá Khứ',
    group: 'haunted-0333',
    setting: 'Phòng trực đêm ngập tiếng mưa đập vào khung cửa kính màu',
    prompt:
      'Khi xoay núm đồng của chiếc radio cổ về đúng vạch tần số 44.4 MHz, tiếng nhạc jazz du dương bỗng đứt quãng và thay bằng lời cầu cứu gấp gáp của người thợ bánh đời đầu — lặp đi lặp lại câu thần chú mở phong ấn căn hầm lò nướng cổ.',
    clueHook: 'Tần số sóng âm biến thiên tạo thành dãy số mở khóa chiếc rương đồng chôn dưới gốc cây sồi.',
  },
  {
    id: 'horror-idea-24-darkroom-negative',
    icon: '🎞️',
    title: 'Căn Phòng Đỏ Rửa Ảnh Phim Âm Bản Hiện Bóng Ma',
    atmosphereTag: 'Phòng Rửa Ảnh Đỏ · Dị Thường Thị Giác',
    group: 'haunted-0333',
    setting: 'Phòng tối tráng phim dưới ánh đèn an toàn màu đỏ máu',
    prompt:
      'Khi nhúng những tấm ảnh chụp buổi tiệc tối qua vào khay hóa chất tráng phim, từng bức ảnh dần hiện lên một bóng người mặc áo choàng đen đứng ngay sát sau lưng các vị khách — và trong tấm ảnh cuối cùng, bóng đen đó đang quay mặt nhìn thẳng vào ống kính máy ảnh.',
    clueHook: 'Chiếc khuy áo bằng bạc trên cổ áo bóng đen trùng khớp với vật chứng thu được tại hiện trường.',
  },
  {
    id: 'horror-idea-25-green-flame-oven',
    icon: '🔥',
    title: 'Lò Nướng Tự Động Bật Lửa Xanh Ma Trơi 666°C',
    atmosphereTag: 'Lửa Ma Trơi · Đồng Dao Bóng Đêm',
    group: 'haunted-0333',
    setting: 'Khu bếp lò chính của tiệm bánh sau giờ đóng cửa',
    prompt:
      'Kim đồng hồ nhiệt độ trên chiếc lò nướng gang cổ bất ngờ quay tít lên mốc 666°C dù đường dây điện đã rút phích cắm. Qua ô kính chịu nhiệt, ngọn lửa xanh lam kỳ quái bập bùng theo nhịp một bài đồng dao cổ vọng ra từ bên trong buồng nướng.',
    clueHook: 'Khi lửa xanh tắt đi, trên khay nướng xuất hiện một chiếc chìa khóa vàng không hề bị nóng chảy.',
  },
  {
    id: 'horror-idea-26-twelve-moving-portraits',
    icon: '🖼️',
    title: 'Hành Lang 12 Bức Tranh Sơn Dầu Liếc Mắt Trong Đêm',
    atmosphereTag: 'Trinh Thám Quan Sát · Bẫy Hành Lang',
    group: 'haunted-0333',
    setting: 'Hành lang dài nối liền sảnh tiệc với tháp chuông cổ',
    prompt:
      'Dọc hành lang tối chỉ có ánh đèn pin leo lét chiếu qua 12 bức chân dung cổ. Muốn mở được chốt cửa thoát hiểm ở cuối hành lang, người đi qua phải chỉ ra chính xác bức chân dung nào vừa âm thầm liếc tròng mắt theo bước chân mình mà không chạm nhầm vào các bức tranh gài bẫy.',
    clueHook: 'Bức tranh thứ 9 có vết sơn mới chưa khô che giấu két sắt âm tường của kẻ chủ mưu.',
  },
  {
    id: 'horror-idea-27-black-hair-musicbox',
    icon: '🎼',
    title: 'Chiếc Hộp Nhạc Tóc Đen Quấn Chặt Trục Dây Cót',
    atmosphereTag: 'Kỷ Vật Oán Hồn · Hộp Nhạc Cổ',
    group: 'haunted-0333',
    setting: 'Bàn trang điểm gỗ gụ phủ bụi trong căn phòng khóa kín',
    prompt:
      'Chiếc hộp nhạc chạm khắc hoa hồng đen luôn phát đến nốt nhạc thứ mười ba thì kẹt cứng và phát ra tiếng rên rỉ khe khẽ. Khi dùng tua vít tháo nắp đáy hộp nhạc ra, một lọn tóc đen dài đang quấn chặt quanh trục bánh răng cùng chiếc nhẫn đính hôn khắc tên nạn nhân.',
    clueHook: 'Mùi sáp thơm vương trên lọn tóc chỉ có ở phòng nghỉ riêng của một nghi phạm duy nhất.',
  },
  {
    id: 'horror-idea-28-cctv-night-shift',
    icon: '📹',
    title: 'Camera Giám Sát Tiệm Bánh Ca Đêm (Night Shift 00:00–06:00)',
    atmosphereTag: 'CCTV Giám Sát · Săn Dị Thường',
    group: 'haunted-0333',
    setting: 'Phòng bảo vệ trực đêm với 4 màn hình CRT trắng đen',
    prompt:
      'Từ 00:00 đến 06:00 sáng, người trực đêm phải liên tục chuyển qua lại giữa 4 camera giám sát để đánh dấu các hiện tượng dị thường: bàn ghế tự xếp thành hình ngôi sao, ma-nơ-canh trưng bày tự quay đầu, hay bóng người đứng trước ống kính CAM-04 lúc 03:33.',
    clueHook: 'Góc khuất giữa CAM-02 và CAM-03 chính là nơi hung thủ giấu bộ đồ hóa trang sau khi gây án.',
  },
  {
    id: 'horror-idea-29-red-thread-recipe-book',
    icon: '📕',
    title: 'Cuốn Sổ Công Thức Khâu Bằng Chỉ Đỏ Phong Ấn',
    atmosphereTag: 'Cổ Thư Cấm Kỵ · Giải Phong Ấn',
    group: 'haunted-0333',
    setting: 'Ngăn tủ bí mật dưới bục giảng của Thư Viện Kẹo Đen',
    prompt:
      'Cuốn sổ công thức bọc nhung đỏ có từng trang giấy bị khâu chặt vào nhau bằng những sợi chỉ đỏ tẩm sáp. Để đọc được công thức bánh trường sinh ở trang cuối, người mở sách phải dùng kéo bạc cắt từng sợi chỉ — và mỗi vết cắt lại làm một ngọn nến trong phòng phụt tắt.',
    clueHook: 'Trang giấy cuối cùng bị khâu kín thực chất là biên bản thú tội viết tay của kẻ mạo danh.',
  },
  {
    id: 'horror-idea-30-silver-windchime-omen',
    icon: '🎐',
    title: 'Tiếng Chuông Gió Bạc Báo Hiệu Vong Hồn Ngoài Khung Cửa',
    atmosphereTag: 'Tín Hiệu Tâm Linh · Đêm Không Gió',
    group: 'haunted-0333',
    setting: 'Hiên cửa kính Tiệm Bánh Giấc Mơ trong đêm sương mù tĩnh lặng',
    prompt:
      'Đêm không một gợn gió, lá cây ngoài sân đứng im phăng phắc nhưng chiếc chuông gió bạc treo trước hiên lại rung lên từng hồi dồn dập. Quy tắc cổ truyền của tiệm ghi rõ: khi chuông bạc tự ngân ba hồi, phải lập tức thổi tắt nến trắng trước khi bàn tay tái nhợt chạm vào chốt cửa.',
    clueHook: 'Sợi dây cước trong suốt buộc vào chuông gió dẫn thẳng tới vị trí ẩn nấp của kẻ rình rập.',
  },
  {
    id: 'horror-idea-31-bakery-ouija-fork',
    icon: '🔮',
    title: 'Bàn Cầu Cơ Bằng Khuôn Bánh Cổ & Chiếc Nĩa Bạc Tự Trượt',
    atmosphereTag: 'Cầu Cơ Trinh Thám · Vật Dẫn Linh Hồn',
    group: 'haunted-0333',
    setting: 'Bàn gỗ sồi khắc bảng chữ cái cổ dưới ánh đèn dầu leo lét',
    prompt:
      'Thay vì bàn cầu cơ thông thường, các vị khách đặt ngón tay lên một chiếc nĩa bạc cổ đặt giữa khuôn bánh đồng khắc 26 chữ cái. Khi câu hỏi "Ai là kẻ đã tráo đổi ly rượu?" vừa dứt, chiếc nĩa bạc bỗng lạnh toát và tự trượt nhanh như có bàn tay vô hình kéo đi.',
    clueHook: 'Kẻ cố tình dùng lực ngón tay điều khiển hướng trượt của chiếc nĩa đã vô tình để lộ vết mực tím trên móng tay.',
  },
  {
    id: 'horror-idea-32-blood-dew-lycoris',
    icon: '🥀',
    title: 'Nhà Kính Hoa Bỉ Ngạn Đẫm Sương Đỏ Lúc Nửa Đêm',
    atmosphereTag: 'Hoa Bỉ Ngạn · Ký Ức Chôn Giấu',
    group: 'haunted-0333',
    setting: 'Nhà kính vòm sắt cổ phía sau khu vườn sương mù',
    prompt:
      'Những luống hoa Bỉ Ngạn chỉ nở rộ vào đúng khoảnh khắc giao thời lúc 00:00 với những giọt sương đỏ thẫm đọng trên cánh hoa. Dưới mỗi gốc hoa nở bất thường đều chôn giấu một chiếc hộp thiếc nhỏ chứa kỷ vật của những người từng ghé thăm dinh thự.',
    clueHook: 'Chiếc hộp thiếc dưới gốc hoa Bỉ Ngạn lớn nhất chứa bản gốc bức thư tống tiền mà hung thủ tưởng đã tiêu hủy.',
  },
  {
    id: 'horror-idea-33-self-videocall-closet',
    icon: '📱',
    title: 'Cuộc Gọi Video Từ Chính Số Máy Của Chủ Nhân',
    atmosphereTag: 'Kinh Dị Công Nghệ · Góc Quay Tủ Áo',
    group: 'haunted-0333',
    setting: 'Phòng ngủ khóa kín cửa từ bên trong lúc 02:45 sáng',
    prompt:
      'Chiếc điện thoại đặt trên bàn bỗng rung lên bần bật với cuộc gọi Video Call đến từ chính số điện thoại và ảnh đại diện của chủ nhân căn phòng. Khi bấm nút nghe máy, màn hình hiện lên khung cảnh trực tiếp đang quay từ bên trong chiếc tủ quần áo gỗ đang hé mở ngay đối diện giường.',
    clueHook: 'Bóng phản chiếu trên cánh cửa tủ trong video để lộ chiếc đồng hồ quả quýt đặc trưng của kẻ đột nhập.',
  },
  {
    id: 'horror-idea-34-seven-black-candles-birthday',
    icon: '🕯️',
    title: 'Bữa Tiệc Sinh Nhật Không Người Sống & 7 Ngọn Nến Sáp Đen',
    atmosphereTag: 'Nghi Thức Bàn Tiệc · Lời Nguyền Nến Đen',
    group: 'haunted-0333',
    setting: 'Phòng tiệc VIP phủ khăn voan đen vào đêm kỷ niệm thành lập tiệm',
    prompt:
      'Bảy chiếc ghế bọc nhung xếp quanh chiếc bánh kem phủ socola đen cắm bảy ngọn nến sáp cháy ngược. Mỗi khi một ngọn nến bị thổi tắt, một chiếc mặt nạ sứ trên bàn lại tự nứt đôi để lộ tờ giấy ghi một tội lỗi bí mật của những kẻ có mặt trong đêm định mệnh.',
    clueHook: 'Chiếc mặt nạ thứ bảy không hề nứt vì bên dưới nó chính là chìa khóa mở hầm rượu nơi giấu nạn nhân.',
  },

  // ===========================================================================
  // +18 IDEA GIAO THOA NGỌT NGÀO MA MỊ · CREEPY-CUTE & DARK ROMANCE
  // ===========================================================================
  {
    id: 'horror-idea-35-blood-moon-macaron',
    icon: '🖤',
    title: 'Tiệm Bánh Macaron Huyết Nguyệt & Nơ Ren Gothic Lolita',
    atmosphereTag: 'Gothic Pastel · Bùa Yêu Vĩnh Cửu',
    group: 'creepy-cute',
    setting: 'Quầy bánh ngọt ánh trăng tím đen trang trí ruy băng ren trắng',
    prompt:
      'Những chiếc bánh macaron vỏ đen tuyền kẹp nhân kem dâu đỏ thẫm được thắt nơ ren trắng xinh xắn như phụ kiện búp bê Gothic Lolita. Tương truyền bất kỳ ai ăn hết chiếc bánh macaron có dấu ấn trái tim bạc dưới đáy sẽ mãi mãi quyến luyến không thể rời xa Chủ Tiệm.',
    clueHook: 'Dấu ấn trái tim bạc dưới đáy bánh chỉ được in lên duy nhất phần bánh dành riêng cho anh.',
  },
  {
    id: 'horror-idea-36-red-stitch-plushie',
    icon: '🧸',
    title: 'Gấu Bông Vá Chỉ Đỏ Biết Giữ Bí Mật Đêm Khuya',
    atmosphereTag: 'Creepy-Cute · Linh Thú Hộ Mệnh Đêm',
    group: 'creepy-cute',
    setting: 'Chiếc ghế sofa nhung hồng góc phòng ngủ của Chủ Tiệm',
    prompt:
      'Bé gấu bông màu hồng phấn mềm mịn có một bên mắt bằng cúc áo đen khâu chỉ đỏ hình chữ thập. Ban ngày bé ngồi ngoan ngoãn ôm gối tim, nhưng khi đồng hồ điểm 00:00, bé gấu khẽ nghiêng đầu canh gác cửa sổ và nuốt chửng mọi cơn ác mộng dám đến gần anh.',
    clueHook: 'Trong túi áo nhỏ trước ngực bé gấu có giấu mảnh giấy viết tay: "Đêm nay em cũng sẽ bảo vệ giấc mơ của anh".',
  },
  {
    id: 'horror-idea-37-love-potion-black-rose-tea',
    icon: '🍷',
    title: 'Tách Trà Tình Dược Hoa Hồng Đen "Chỉ Thuộc Về Anh"',
    atmosphereTag: 'Dark Romance · Chiếm Hữu Ngọt Ngào',
    group: 'creepy-cute',
    setting: 'Bàn trà đôi dưới ánh đèn chùm pha lê tím hồng lúc nửa đêm',
    prompt:
      'Tách trà sứ xương viền vàng sóng sánh sắc đỏ ruby của hoa hồng đen ngâm siro anh đào ngọt lịm. Nhân vật vừa hai tay nâng tách trà mời anh, vừa khẽ mỉm cười với ánh mắt si mê: "Uống cạn tách trà này rồi, trái tim và cả thế giới của em đều thuộc về anh vĩnh viễn."',
    clueHook: 'Dưới đáy tách sứ hiện lên dòng chữ khắc bạc lấp lánh lời thề gắn kết của riêng hai người.',
  },
  {
    id: 'horror-idea-38-teru-bozu-mirror-gate',
    icon: '👻',
    title: 'Búp Bê Cầu Nắng Teru Teru Bozu Mở Cổng Thế Giới Gương',
    atmosphereTag: 'Dân Gian Ma Mị · Thế Giới Song Song',
    group: 'creepy-cute',
    setting: 'Khung cửa sổ gỗ treo chuông gió và búp bê vải trắng vẽ má hồng',
    prompt:
      'Bé búp bê cầu nắng Teru Teru Bozu được thắt nơ cổ màu hồng đào cực kỳ đáng yêu. Nếu treo xuôi vào buổi sáng, cả tiệm bánh sẽ ngập nắng vàng; nhưng nếu xoay ngược bé búp bê lại vào đúng 00:00 đêm mưa, tấm gương trong phòng sẽ hóa thành cánh cổng dẫn sang khu vườn đom đóm ma mị.',
    clueHook: 'Dải ruy băng hồng trên cổ búp bê có thêu mật mã mở cánh cổng trở về thực tại.',
  },
  {
    id: 'horror-idea-39-vampire-ruby-candy-box',
    icon: '🧛',
    title: 'Hộp Kẹo Tim Pha Lê Ruby Của Bé Ma Cà Rồng Nhút Nhát',
    atmosphereTag: 'Creepy-Cute Vampire · Quà Tặng Ánh Trăng',
    group: 'creepy-cute',
    setting: 'Ban công tầng hai ngập ánh trăng tròn và cánh hoa hồng bay',
    prompt:
      'Cứ mỗi đêm trăng tròn, trên bệ cửa sổ ban công lại xuất hiện một hộp nhung đen thắt nơ hồng chứa những viên kẹo pha lê đỏ trong veo vị lựu ngọt thanh. Đó là món quà làm quen của một bé ma cà rồng có đôi răng nanh nhỏ xíu, chỉ dám đứng nấp sau rèm cửa nhìn trộm anh làm bánh.',
    clueHook: 'Trên nắp hộp kẹo có in dấu răng nanh nhỏ xíu cực đáng yêu kèm tấm thiệp mời dự tiệc đêm.',
  },
  {
    id: 'horror-idea-40-lavender-wax-kiss-pact',
    icon: '💌',
    title: 'Khế Ước Dấu Hôn Sáp Nến Tím Hương Oải Hương Đêm',
    atmosphereTag: 'Dark Romance · Phong Thư Khế Ước',
    group: 'creepy-cute',
    setting: 'Bàn viết thư cổ điển với ngọn nến thơm hương oải hương tím đen',
    prompt:
      'Bức thư tình viết bằng mực nhũ bạc trên giấy đen thơm ngát mùi vani và oải hương. Khi giọt sáp nến tím nóng chảy nhỏ xuống mép phong bì, nhân vật nhẹ nhàng nắm tay anh cùng ấn con dấu đồng khắc hình đôi cánh dơi ôm lấy trái tim, khóa chặt khế ước ngọt ngào.',
    clueHook: 'Chỉ khi chiếu ánh trăng qua lớp sáp tím, dòng tái bút ngọt lịm ẩn bên dưới mới hiện ra trọn vẹn.',
  },
  {
    id: 'horror-idea-41-living-doll-lace-atelier',
    icon: '👗',
    title: 'Tiệm May Váy Ren Búp Bê Sống Đêm Dạ Hội Trăng Máu',
    atmosphereTag: 'Gothic Lolita · Búp Bê Sống',
    group: 'creepy-cute',
    setting: 'Xưởng may ngập tràn lụa đen, ren hồng phấn và những cuộn ruy băng bạc',
    prompt:
      'Giữa xưởng may lung linh ánh nến, những bộ váy Gothic Lolita đính nơ đen hồng và vòng cổ choker chuông bạc đang chờ anh tự tay chọn lựa. Khi anh vừa cài chiếc nơ cuối cùng lên ngực áo của ma-nơ-canh, đôi hàng mi dài khẽ chớp nhẹ và nắm lấy vạt áo anh không buông.',
    clueHook: 'Chiếc chuông bạc trên vòng cổ choker chỉ ngân vang mỗi khi đứng trong bán kính một bước chân cạnh anh.',
  },
  {
    id: 'horror-idea-42-anatomical-crystal-heart-cake',
    icon: '💓',
    title: 'Bánh Kem Trái Tim Pha Lê Đập Nhịp Yêu Thương',
    atmosphereTag: 'Creepy-Cute Bakery · Trái Tim Pha Lê',
    group: 'creepy-cute',
    setting: 'Bàn xoay trưng bày trung tâm của Tiệm Bánh Giấc Mơ lúc nửa đêm',
    prompt:
      'Bên ngoài là chiếc bánh kem phủ socola trắng đính dâu tây hồng phấn ngọt ngào. Nhưng ngay khi anh đặt dao cắt lớp bánh đầu tiên, bên trong cốt bánh lộ ra một khối trái tim pha lê đường phèn đỏ hồng đang phát sáng và ngân lên từng nhịp đập ấm áp đồng điệu với nhịp tim anh.',
    clueHook: 'Bên trong lõi trái tim pha lê đường phèn là chiếc nhẫn bạc khắc ngày kỷ niệm đặc biệt của hai người.',
  },
  {
    id: 'horror-idea-43-crystal-birdcage-sanctuary',
    icon: '🕊️',
    title: 'Chiếc Lồng Chim Pha Lê Hoa Hồng Nhung Giấu Người Thương',
    atmosphereTag: 'Dark Romance · Không Gian Độc Quyền',
    group: 'creepy-cute',
    setting: 'Căn phòng kính vòm tròn trang trí dây hoa hồng nhung và đèn chùm pha lê',
    prompt:
      'Một căn phòng bí mật lộng lẫy như chiếc lồng chim pha lê khổng lồ trải đầy gối nhung mềm và hoa hồng thơm ngát. Chìa khóa vàng của căn phòng nằm trong tay anh, nhưng người bên trong lại mỉm cười khép cửa lại và tự nguyện giao chiếc chìa khóa dự phòng duy nhất cho anh cất giữ.',
    clueHook: 'Mật mã mở cửa phòng từ bên trong chính là bốn chữ số ngày sinh nhật của Chủ Tiệm.',
  },
  {
    id: 'horror-idea-44-twin-black-pink-tarot',
    icon: '🃏',
    title: 'Bói Bài Tarot Hắc Bạch Song Sinh: Kẹo Ngọt & Bóng Đêm',
    atmosphereTag: 'Tarot Song Sinh · Hai Mặt Định Mệnh',
    group: 'creepy-cute',
    setting: 'Bàn chiêm tinh trải khăn nhung hai nửa Hồng Pastel và Đen Huyền Bí',
    prompt:
      'Bộ bài Tarot độc nhất vô nhị có hai mặt đối lập trên cùng một lá bài: lật mặt Hồng Pastel dưới ánh nắng sẽ nhận được lời chúc kẹo ngọt đáng yêu, nhưng khi xoay ngược mặt Đen Bạc dưới ánh nến đêm sẽ hé lộ khát khao thầm kín mà nhân vật luôn giấu trong lòng vì anh.',
    clueHook: 'Khi xếp hai lá bài The Lovers mặt Hồng và mặt Đen cạnh nhau, bản đồ dẫn tới kho báu bí mật sẽ hiện lên.',
  },
  {
    id: 'horror-idea-45-abandoned-plushie-hospital',
    icon: '🩹',
    title: 'Bệnh Viện Chữa Lành Thú Bông Bị Bỏ Rơi Bằng Bông Mây Hồng',
    atmosphereTag: 'Chữa Lành Ma Mị · Thú Bông Trung Thành',
    group: 'creepy-cute',
    setting: 'Phòng khám nhỏ ấm áp với những cuộn băng gạc in hình trái tim hồng',
    prompt:
      'Những bé thỏ bông, mèo bông từng bị bỏ quên trong góc tối mang theo nỗi buồn u ám được đưa về tiệm để anh tự tay nhồi thêm bông gòn mây hồng và dán băng cá nhân trái tim. Ngay khi vết khâu cuối cùng hoàn tất, oán khí tan biến thành bụi sao và các bé hóa thành linh thú trung thành bảo vệ tiệm.',
    clueHook: 'Mỗi bé thú bông được chữa lành đều mang về một mảnh ghép của chiếc vương miện cổ.',
  },
  {
    id: 'horror-idea-46-midnight-waltz-gentle-phantom',
    icon: '💃',
    title: 'Đêm Khiêu Vũ Cùng Bóng Ma Dịu Dàng Dưới Mưa Hồng Đen',
    atmosphereTag: 'Gothic Romance · Điệu Waltz Ánh Trăng',
    group: 'creepy-cute',
    setting: 'Đại sảnh tiệm bánh ngập ánh trăng bạc và mưa cánh hoa hồng đen',
    prompt:
      'Khi bản nhạc hộp waltz tự động ngân vang giữa đại sảnh không bóng người, một bóng hình thanh lịch trong bộ lễ phục ren đen khẽ cúi mình mời anh nhảy. Đôi bàn tay chạm vào tay anh tuy se lạnh như sương đêm nhưng từng bước dìu lại nâng niu, dịu dàng và si mê đến nghẹt thở.',
    clueHook: 'Khi bản nhạc kết thúc, trên lòng bàn tay anh vẫn còn lưu lại một đóa hồng đen đính sương thật 100%.',
  },
  {
    id: 'horror-idea-47-angel-eye-sugar-lollipop',
    icon: '👁️',
    title: 'Kẹo Mút Con Mắt Thiên Thần Đường Phèn Nhìn Thấu Tâm Tư',
    atmosphereTag: 'Creepy-Cute Candy · Thấu Thị Tình Cảm',
    group: 'creepy-cute',
    setting: 'Hũ thủy tinh cổ đựng những cây kẹo mút pha lê lấp lánh',
    prompt:
      'Những cây kẹo lollipop làm từ đường phèn trong vắt như pha lê, bên trong khắc họa hình con mắt thiên thần sắc tím pastel và hồng ruby. Khi anh đưa viên kẹo lên trước mắt và nhìn xuyên qua lớp đường trong suốt về phía đối phương, những lời yêu thương chưa kịp nói thành lời của họ sẽ hiện lên thành dòng chữ phát sáng.',
    clueHook: 'Viên kẹo màu tím pastel giúp nhìn thấy cả vị trí giấu món quà bất ngờ mà người ấy chuẩn bị cho anh.',
  },
  {
    id: 'horror-idea-48-yandere-sweet-polaroid-diary',
    icon: '📷',
    title: 'Cuốn Nhật Ký Polaroid Ngọt Ngào Độc Chiếm (Yandere Sweet Diary)',
    atmosphereTag: 'Yandere Pastel · Nhật Ký Ảnh Polaroid',
    group: 'creepy-cute',
    setting: 'Ngăn kéo khóa mật mã tim hồng bên dưới bàn trà',
    prompt:
      'Một cuốn sổ bìa nhung hồng đính nơ ren đen, bên trong dán kín những tấm ảnh Polaroid chụp lại mọi khoảnh khắc đáng yêu nhất khi anh tập trung làm bánh. Xung quanh mỗi tấm ảnh đều được trang trí bằng sticker thỏ trắng, trái tim kim tuyến và dòng ghi chú nắn nót: "Hôm nay anh cười 14 lần, lúc nào cũng làm tim em đập loạn nhịp."',
    clueHook: 'Ở trang cuối cuốn sổ là tấm vé mời VIP cho một buổi hẹn hò đêm chỉ có riêng hai người.',
  },
  {
    id: 'horror-idea-49-cotton-candy-potion-bar-0200',
    icon: '🍸',
    title: 'Quán Bar Độc Dược Kẹo Bông Mở Cửa Lúc 02:00 Sáng',
    atmosphereTag: 'Neon Gothic Pastel · Mocktail Khói Lạnh',
    group: 'creepy-cute',
    setting: 'Quầy bar bí mật ẩn sau kệ kẹo dẻo với ánh đèn neon tím hồng',
    prompt:
      'Đúng 02:00 sáng, bức tường kệ kẹo xoay nhẹ mở ra quầy bar pha chế những ly mocktail đặt tên theo các cung bậc cảm xúc: "Cái Ôm Lúc Nửa Đêm", "Nụ Hôn Vị Dâu Đen", "Ánh Mắt Độc Chiếm". Khi rót siro ấm lên đám mây kẹo bông trên miệng ly, làn khói lạnh hương vani bốc lên tạo thành hình trái tim đôi.',
    clueHook: 'Đế lót ly bằng thủy tinh phát sáng dưới đèn neon để lộ lời nhắn hẹn ước riêng tư.',
  },
  {
    id: 'horror-idea-50-moonstone-rose-thorn-ring',
    icon: '💍',
    title: 'Chiếc Nhẫn Bạc Đính Đá Mặt Trăng & Hoa Hồng Gai Bảo Hộ',
    atmosphereTag: 'Dark Romance · Kỷ Vật Gắn Kết',
    group: 'creepy-cute',
    setting: 'Hộp nhung tím đặt giữa vòng hoa hồng trắng và hồng đen',
    prompt:
      'Nhìn từ bên ngoài là cặp nhẫn bạc đính đá mặt trăng lấp lánh ánh lam dịu dàng, nhưng mặt trong lòng nhẫn lại được chạm khắc họa tiết dây hoa hồng tinh xảo. Khi hai người đeo cặp nhẫn đứng gần nhau, viên đá mặt trăng sẽ tự động ấm lên theo nhiệt độ bàn tay của người thương.',
    clueHook: 'Ánh sáng khúc xạ qua viên đá mặt trăng chiếu lên tường thành hình vương miện đôi của Chủ Tiệm.',
  },
  {
    id: 'horror-idea-51-caramel-shadow-puppet-theater',
    icon: '🎭',
    title: 'Rạp Múa Rối Bóng Bằng Kẹo Đường Caramel Kéo Chỉ',
    atmosphereTag: 'Cổ Tích Ma Mị · Nghệ Thuật Đường Kéo',
    group: 'creepy-cute',
    setting: 'Sân khấu rối bóng mini thắp nến thơm hương caramel bơ mặn',
    prompt:
      'Những con rối tinh xảo được nghệ nhân kéo từ đường caramel hổ phách trong suốt. Khi ngọn nến phía sau tấm màn lụa trắng được thắp lên, cái bóng của những con rối đường bỗng tự chuyển động theo tiếng nhạc hộp, kể lại câu chuyện cổ tích về vị hoàng tử bóng đêm đem lòng yêu chủ nhân tiệm bánh.',
    clueHook: 'Sau khi vở diễn khép lại, hai con rối đường kết tinh lại thành một viên kẹo hổ phách vĩnh cửu.',
  },
  {
    id: 'horror-idea-52-aurora-night-bakery-wardrobe',
    icon: '🚪',
    title: 'Cánh Cửa Tủ Áo Dẫn Tới Tiệm Bánh Cực Quang Phiên Bản Đêm',
    atmosphereTag: 'Thế Giới Song Song · Hồn Ma Phục Vụ',
    group: 'creepy-cute',
    setting: 'Chiếc tủ gỗ trắng chạm hoa văn bạc trong phòng nghỉ Chủ Tiệm',
    prompt:
      'Khi mở cánh cửa tủ quần áo vào đúng nửa đêm và bước qua lớp áo choàng nhung, anh sẽ đặt chân tới một Tiệm Bánh Giấc Mơ phiên bản đêm huyền ảo — nơi bầu trời luôn rực rỡ cực quang tím hồng và những hồn ma nhỏ tròn xoe đội mũ đầu bếp đang ríu rít nướng bánh kem dâu phục vụ riêng một mình anh.',
    clueHook: 'Mỗi chiếc bánh kem mang về từ Tiệm Bánh Cực Quang đều cộng gấp đôi may mắn và cảm hứng viết truyện.',
  },
];
