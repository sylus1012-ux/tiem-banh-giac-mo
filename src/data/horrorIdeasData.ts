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

  // ===========================================================================
  // +25 IDEA MỚI CHO GÓC KINH DỊ (8 KỲ ÁN CỔ ĐIỂN · 9 MA ÁM 03:33 · 8 CREEPY-CUTE)
  // ===========================================================================
  {
    id: 'horror-idea-53-ash-hourglass',
    icon: '⏳',
    title: 'Chiếc Đồng Hồ Cát Chảy Ngược Bằng Tro Xương Cổ',
    atmosphereTag: 'Kỳ Án Thời Gian · Đồng Hồ Cát',
    group: 'classic',
    setting: 'Phòng nghiên cứu cổ vật khóa kín giữa cơn bão tuyết',
    prompt:
      'Trên bàn gỗ mun của nhà sưu tầm đã gục ngã là một chiếc đồng hồ cát pha lê kỳ lạ: từng hạt tro trắng mịn không hề rơi xuống mà lại bay ngược lên bầu trên mỗi khi có ai bước vào phòng. Khi hạt tro cuối cùng chạm đỉnh, tiếng chuông nhỏ vang lên đánh dấu đúng thời điểm vụ đầu độc được sắp đặt.',
    clueHook: 'Lớp sáp niêm phong dưới đáy đồng hồ cát có in dấu vân tay của kẻ đã đổi thuốc trợ tim thành bột độc.',
  },
  {
    id: 'horror-idea-54-parchment-confession',
    icon: '📜',
    title: 'Bức Thư Nặc Danh Viết Trên Da Thuộc Không Bao Giờ Cháy',
    atmosphereTag: 'Mật Thư Cổ · Lò Sưởi Đêm',
    group: 'classic',
    setting: 'Phòng khách lò sưởi đá hoa cương đêm giao thừa',
    prompt:
      'Bốn người thừa kế lần lượt ném bức thư tống tiền bằng da thuộc cổ vào ngọn lửa đỏ rực trong lò sưởi để phi tang chứng cứ. Thế nhưng sáng hôm sau, bức thư vẫn nằm nguyên vẹn trên mặt bàn ăn bằng bạc, chỉ có thêm một dòng tên mới vừa được khắc bằng vết xước đỏ thẫm.',
    clueHook: 'Loại da chống cháy ấy chỉ được cắt từ bộ sưu tập gáy sách cổ trong phòng riêng của vị luật sư.',
  },
  {
    id: 'horror-idea-55-ghost-steamboat-cabin4',
    icon: '🚢',
    title: 'Khoang Tàu Hơi Nước Số 4 Trôi Giữa Sông Sương Mù',
    atmosphereTag: 'Án Mạng Trên Sông · Phòng Khép Kín',
    group: 'classic',
    setting: 'Con tàu hơi nước cổ dừng máy giữa dải sương trắng lúc nửa đêm',
    prompt:
      'Tiếng còi tàu vang lên ba hồi dù khoang máy đã tắt lò từ lâu. Khi mở cửa khoang VIP số 4 khóa trái từ bên trong, hành khách trên giường đã biến mất không dấu vết, chỉ còn lại chiếc áo choàng sũng nước sông lạnh buốt và tấm vé lên tàu ghi ngày khởi hành từ 40 năm trước.',
    clueHook: 'Cửa sổ tròn bằng đồng bên mạn tàu vẫn khô ráo chứng tỏ kẻ thủ ác chưa từng nhảy xuống sông.',
  },
  {
    id: 'horror-idea-56-dual-key-musicbox',
    icon: '🗝️',
    title: 'Chiếc Rương Nhạc Dây Thiều Khóa Hai Chìa Trái Dấu',
    atmosphereTag: 'Trinh Thám Kho Báu · Bẫy Cơ Khí',
    group: 'classic',
    setting: 'Tầng hầm chứa bạc của gia tộc thợ đồng hồ',
    prompt:
      'Để mở chiếc rương sắt chứa bản thiết kế tối mật, hai người giữ chìa khóa phải xoay cùng lúc theo hai chiều ngược nhau. Nhưng đêm nay chiếc rương tự bật mở trong khi một người giữ chìa đã ngã gục — và kim nhọn tẩm độc bên trong ổ khóa chính là chiếc bẫy được kích hoạt từ bên ngoài.',
    clueHook: 'Dưới khe rương kẹt lại mảnh ren tay áo bị xé rách đúng lúc bẫy lò xo bật ra.',
  },
  {
    id: 'horror-idea-57-crimson-chessboard',
    icon: '♟️',
    title: 'Bàn Cờ Vua Đá Thạch Anh Với Quân Hậu Nhuốm Đỏ',
    atmosphereTag: 'Đấu Trí Sát Nhân · Nước Cờ Tử Thần',
    group: 'classic',
    setting: 'Phòng cờ tầng tháp trong đêm sấm sét',
    prompt:
      'Nạn nhân bị hạ gục ngay khi đang chuẩn bị thực hiện nước chiếu hết trên bàn cờ thạch anh trắng. Duy nhất quân Hậu đen không nằm trên ô vuông mà bị đẩy sang cạnh bàn, chỉ mũi nhọn về phía bức tường treo danh sách khách mời — như một lời chỉ điểm cuối cùng trước khi tắt thở.',
    clueHook: 'Dưới đế quân Hậu bằng bạc có giấu mảnh giấy ghi chép nợ nần của một đối thủ thua cuộc.',
  },
  {
    id: 'horror-idea-58-train-car-seven-hat',
    icon: '🎩',
    title: 'Chiếc Mũ Phớt Đen Bỏ Quên Trên Toa Tàu Số 7',
    atmosphereTag: 'Trinh Thám Đường Sắt · Danh Tính Giả',
    group: 'classic',
    setting: 'Toa tàu ngủ hạng nhất tuyến đường đêm xuyên núi tuyết',
    prompt:
      'Đoàn tàu chạy xuyên hầm tối suốt năm phút, và khi ánh đèn vàng bật sáng trở lại, vị khách ngồi ghế cửa sổ đã biến mất cùng chiếc va-li tài liệu mật. Thứ duy nhất còn lại là chiếc mũ phớt đen vành rộng đặt gọn gàng trên gối cùng điếu xì gà vẫn đang cháy dở.',
    clueHook: 'Mặt trong vành mũ thêu tên viết tắt của nhân viên soát vé — người duy nhất có chìa khóa thông các toa.',
  },
  {
    id: 'horror-idea-59-persian-rug-trapdoor',
    icon: '🪙',
    title: 'Tấm Thảm Nhung Cổ Che Giấu Cửa Sập Hầm Bạc',
    atmosphereTag: 'Bí Ẩn Dinh Thự · Lối Đi Ngầm',
    group: 'classic',
    setting: 'Thư phòng lát gỗ thông dưới tầng trệt dinh thự cổ',
    prompt:
      'Cả căn phòng khóa chặt bốn phía nhưng vết kéo lê kỳ lạ lại đột ngột biến mất ngay chính giữa tấm thảm dệt tay đắt tiền. Khi dùng đầu gậy gõ nhẹ xuống mặt thảm, tiếng vọng rỗng từ bên dưới hé lộ cả một đường hầm bí mật lát đầy đồng xu bạc cổ dẫn thẳng ra bến thuyền.',
    clueHook: 'Một đồng xu bạc bị kẹt trong bản lề cửa sập ghi đúng niên đại năm xảy ra vụ mất tích đầu tiên.',
  },
  {
    id: 'horror-idea-60-frozen-champagne-jade',
    icon: '🥂',
    title: 'Viên Ngọc Bích Đóng Băng Trong Ly Sâm Panh Vỡ',
    atmosphereTag: 'Án Mạng Tiệc Tối · Bằng Chứng Đá Lạnh',
    group: 'classic',
    setting: 'Bàn tiệc kính ngoài trời giữa đêm đông âm độ',
    prompt:
      'Trong bữa tiệc kỷ niệm dưới tuyết rơi, chiếc ly pha lê của vị chủ tọa vỡ tan ngay khi chạm cốc. Giữa đống mảnh thủy tinh và đá viên đang đóng băng cứng, một viên ngọc bích khắc ấn tín gia tộc lộ ra — vật chứng mà mọi người đều tưởng đã chìm xuống đáy hồ từ thập kỷ trước.',
    clueHook: 'Khay đá được phục vụ riêng cho bàn chủ tọa có dấu vết bị tráo đổi ngay trước giờ nâng ly 10 phút.',
  },
  {
    id: 'horror-idea-61-scheduled-message-0333',
    icon: '💬',
    title: 'Tin Nhắn Hẹn Giờ Lúc 03:33 Từ Tài Khoản Đã Xóa Vĩnh Viễn',
    atmosphereTag: 'Kinh Dị Số · Dư Ảnh 03:33',
    group: 'haunted-0333',
    setting: 'Căn phòng trọ tĩnh lặng chỉ còn ánh sáng xanh từ màn hình điện thoại',
    prompt:
      'Tài khoản mạng xã hội của người bạn cũ đã ngừng hoạt động suốt năm năm bỗng gửi đến một tin nhắn dài đúng 03:33 sáng, kèm tấm ảnh chụp chính cánh cửa phòng của bạn từ góc nhìn ngoài hành lang. Dòng chữ cuối chỉ vỏn vẹn bốn từ: "Đừng mở khóa cửa."',
    clueHook: 'Metadata của bức ảnh không phải ảnh cũ mà được chụp bằng camera an ninh tầng trên cách đó 12 giây.',
  },
  {
    id: 'horror-idea-62-attic-window-knocks',
    icon: '🪟',
    title: 'Tiếng Gõ Nhẹ Vào Cửa Sổ Tầng Áp Mái Từ Bên Ngoài Không Trung',
    atmosphereTag: 'Ám Ảnh Độ Cao · Bóng Đêm Ngoài Kính',
    group: 'haunted-0333',
    setting: 'Phòng ngủ tầng 4 không có ban công hay gờ tường bám',
    prompt:
      'Bên ngoài ô cửa sổ kính tầng 4 là khoảng không hun hút không một cành cây chạm tới. Thế nhưng đêm nào đúng 03:33, ba tiếng gõ chậm rãi đều đặn như khớp ngón tay vẫn vang lên trên mặt kính, kèm vệt hơi thở mờ đục từ phía bên ngoài.',
    clueHook: 'Khi tắt hết đèn trong phòng, vết bàn tay trên kính phản chiếu ký hiệu cầu cứu viết ngược từ ngoài vào.',
  },
  {
    id: 'horror-idea-63-breathing-under-bed',
    icon: '🛏️',
    title: 'Nhịp Thở Khò Khè Dưới Gầm Giường Khi Bóng Đèn Vừa Tắt',
    atmosphereTag: 'Nỗi Sợ Kinh Điển · Phòng Ngủ Tối',
    group: 'haunted-0333',
    setting: 'Phòng ngủ gỗ ấm áp bỗng lạnh buốt khi công tắc đèn tắt phụt',
    prompt:
      'Cứ mỗi khi ngọn đèn ngủ vừa bật sang chế độ tắt hẳn, từ bên dưới gầm giường liền vọng lên tiếng thở dài khò khè chậm hơn nhịp thở của bạn đúng nửa giây. Khi bạn nín thở để lắng nghe, nhịp thở bên dưới cũng lập tức im bặt và một bàn tay lạnh chạm nhẹ vào mép ga trải giường.',
    clueHook: 'Soi đèn pin xuống gầm giường không thấy ai, nhưng lớp bụi dày lại hằn rõ hai dấu bàn tay mới tinh.',
  },
  {
    id: 'horror-idea-64-chalkboard-forbidden-menu',
    icon: '🪧',
    title: 'Bảng Thực Đơn Phấn Trắng Tự Viết Thêm Món Cấm Lúc Nửa Đêm',
    atmosphereTag: 'Tiệm Bánh Ma Ám · Quy Tắc Đêm',
    group: 'haunted-0333',
    setting: 'Quầy pha chế yên ắng sau giờ khóa cửa tiệm',
    prompt:
      'Trước khi ra về, nhân viên đã lau sạch sẽ tấm bảng đen ghi thực đơn ngày mai. Nhưng đến 03:33, qua camera đêm hiện rõ từng nét chữ phấn trắng tự động hiện lên giữa bảng, viết tên một món bánh chưa từng tồn tại: "Bánh Ký Ức Đã Mất — Miễn Phí Cho Người Còn Thức".',
    clueHook: 'Bột phấn rơi dưới chân bảng xếp thành mũi tên chỉ thẳng tới ngăn kéo đựng hồ sơ nhân sự cũ.',
  },
  {
    id: 'horror-idea-65-corridor-morse-bulb',
    icon: '💡',
    title: 'Bóng Đèn Hành Lang Nhấp Nháy Đúng Mã Morse Đánh Vần Tên Bạn',
    atmosphereTag: 'Tín Hiệu Ánh Sáng · Đêm Mất Điện',
    group: 'haunted-0333',
    setting: 'Hành lang dài khu tập thể cũ trong đêm sấm chớp',
    prompt:
      'Cả dãy phố mất điện tối đen nhưng riêng bóng đèn sợi đốt ở đầu cầu thang vẫn lập lòe lúc sáng lúc tắt theo nhịp dài ngắn kỳ lạ. Khi ghi chép lại nhịp nhấp nháy đó, dãy mã Morse hiện ra không phải lời cầu cứu — mà là từng chữ cái trong họ tên đầy đủ của chính bạn và lời dặn "Đừng quay đầu lại".',
    clueHook: 'Hộp cầu dao cuối hành lang bị ai đó gắn thêm một rơ-le hẹn giờ điều khiển từ căn phòng bỏ hoang.',
  },
  {
    id: 'horror-idea-66-indoor-black-umbrella',
    icon: '☂️',
    title: 'Chiếc Ô Đen Tự Bung Mở Giữa Phòng Kín Ngày Nắng Gắt',
    atmosphereTag: 'Điềm Báo Tang Tóc · Vật Phẩm Dị Thường',
    group: 'haunted-0333',
    setting: 'Phòng khách ngập nắng trưa nhưng góc tường luôn râm mát kỳ lạ',
    prompt:
      'Tương truyền mở ô trong nhà sẽ gọi bóng tối đến trú ngụ. Chiếc ô vải đen cán gỗ cổ đặt trong góc phòng bỗng tự bật bung ra đánh tách một tiếng giữa trưa hè nắng chói chang, che khuất một khoảng tối đen đặc dù bên ngoài chẳng hề có gió.',
    clueHook: 'Bên dưới tán ô đang mở có từng giọt nước lạnh nhỏ xuống dù cả tuần trời không có lấy một hạt mưa.',
  },
  {
    id: 'horror-idea-67-friday-13-wall-calendar',
    icon: '🗓️',
    title: 'Cuốn Lịch Xé Ngày Luôn Quay Về Đúng Thứ Sáu Ngày 13',
    atmosphereTag: 'Vòng Lặp Ngày · Lời Nguyền Thời Gian',
    group: 'haunted-0333',
    setting: 'Bức tường gạch cũ trong phòng trực của bảo vệ tòa nhà',
    prompt:
      'Mỗi sáng thức dậy bạn đều tự tay xé bỏ tờ lịch cũ và vo tròn ném vào sọt rác. Thế nhưng cứ bước sang 03:33 đêm hôm đó, tờ lịch bị vò nát biến mất không dấu vết và trên tường lại hiện nguyên vẹn trang giấy đỏ rực ghi "Thứ Sáu, ngày 13".',
    clueHook: 'Mặt sau của tờ lịch thứ mười ba chứa dòng ghi chú tay về sai lầm duy nhất cần sửa ở mốc thời gian này.',
  },
  {
    id: 'horror-idea-68-old-stone-well-lullaby',
    icon: '🪨',
    title: 'Khúc Hát Ru Cổ Vọng Lên Từ Miệng Giếng Đá Rêu Phong',
    atmosphereTag: 'Âm Vang Lòng Đất · Bí Mật Dưới Giếng',
    group: 'haunted-0333',
    setting: 'Khoảng sân sau phủ đầy rêu xanh của khu vườn cổ',
    prompt:
      'Chiếc giếng đá đã bị lấp cạn từ nửa thế kỷ trước và đậy kín bằng nắp gỗ nặng trịch. Nhưng vào những đêm không trăng, giọng nữ thanh mảnh hát khúc ru con thuở xưa lại vọng lên từ khe hở nhỏ dưới nắp giếng — ngưng bặt ngay khi có tiếng bước chân tiến lại gần miệng giếng.',
    clueHook: 'Soi đèn xuống đáy giếng khô thấy một chiếc micro giấu kín nối dây về phòng lưu trữ âm thanh cũ.',
  },
  {
    id: 'horror-idea-69-one-way-midnight-ticket',
    icon: '🎫',
    title: 'Tấm Vé Tàu Một Chiều Không Ghi Điểm Đến Dưới Gối Ngủ',
    atmosphereTag: 'Chuyến Tàu Âm Giới · 03:33 Sáng',
    group: 'haunted-0333',
    setting: 'Sân ga hoang vắng hiện ra ngay bên ngoài cửa sau tiệm bánh',
    prompt:
      'Sáng tỉnh dậy, dưới gối bạn xuất hiện một tấm vé tàu giấy cứng in mực đỏ sẫm ghi giờ khởi hành 03:33 và để trống mục nơi đến. Đến tối cùng ngày, mùi khói than đá nồng nặc bỗng tràn qua khe cửa sau dù xung quanh đây hàng chục cây số không hề có đường ray.',
    clueHook: 'Số sê-ri trên cuống vé trùng khít với dãy số khóa tủ giữ đồ thất lạc ở nhà ga trung tâm.',
  },
  {
    id: 'horror-idea-70-lace-umbrella-phantom',
    icon: '🌂',
    title: 'Chiếc Ô Ren Đen Trú Mưa Sao Băng Cùng Hồn Ma Nhỏ',
    atmosphereTag: 'Creepy-Cute · Mưa Sao Băng Đêm',
    group: 'creepy-cute',
    setting: 'Mái hiên gỗ ngắm sao đêm trên tầng thượng tiệm bánh',
    prompt:
      'Khi trận mưa sao băng tím rọi sáng bầu trời đêm, một hồn ma nhỏ đội mũ phù thủy xinh xắn khẽ nghiêng chiếc ô ren đen che trên đầu anh để không một hạt bụi sao lạnh nào rơi trúng tóc. Em ấy vừa cười khúc khích vừa đút cho anh viên kẹo dâu dẻo ấm nóng.',
    clueHook: 'Dưới tán ô ren đen có thêu hai chữ cái đầu tên anh và lời chúc ngủ ngon lấp lánh.',
  },
  {
    id: 'horror-idea-71-cherry-ink-love-letter',
    icon: '🖋️',
    title: 'Lọ Mực Huyết Anh Đào Viết Thư Tình Không Bao Giờ Phai',
    atmosphereTag: 'Dark Romance · Thư Tình Bất Tử',
    group: 'creepy-cute',
    setting: 'Góc bàn thư viện nến thơm với lọ mực thủy tinh cắt giác',
    prompt:
      'Lọ mực thủy tinh màu đỏ thẫm mang hương anh đào chín mọng và vani dịu ngọt. Bất kỳ dòng thư tình nào được viết bằng thứ mực ấy đều tỏa sáng ấm áp khi anh chạm tay vào, và chữ sẽ tự động nổi lên đậm hơn mỗi khi người viết đang nhớ đến anh.',
    clueHook: 'Dưới đáy lọ mực giấu một bông hoa anh đào ép khô từ buổi hẹn đầu tiên của hai người.',
  },
  {
    id: 'horror-idea-72-nightshade-berry-tart',
    icon: '🥧',
    title: 'Bánh Tart Hắc Mai Có Bùa Ngọt Giữ Chân Người Thương',
    atmosphereTag: 'Creepy-Cute Bakery · Bùa Yêu Kẹo Ngọt',
    group: 'creepy-cute',
    setting: 'Tủ bánh ánh trăng lấp lánh với những chiếc tart viền ren socola đen',
    prompt:
      'Vỏ bánh tart socola đen giòn tan ôm lấy lớp nhân mứt quả hắc mai tím thẫm và kem tươi đánh bông hình bông hồng nhỏ. Nhân vật khẽ thì thầm bên tai anh khi dọn đĩa bánh: "Ăn một miếng là nhớ em cả tuần, ăn hết đĩa này là anh chỉ thuộc về em thôi đó."',
    clueHook: 'Giữa tâm chiếc tart có đặt một viên đường tim nhỏ khắc dấu vân tay kỷ niệm.',
  },
  {
    id: 'horror-idea-73-violet-bat-plushie',
    icon: '🦇',
    title: 'Gối Ôm Dơi Bông Nhung Tím Xua Tan Mọi Cơn Bóng Đè',
    atmosphereTag: 'Chữa Lành Ma Mị · Dơi Bông Hộ Mệnh',
    group: 'creepy-cute',
    setting: 'Chiếc giường nệm bông ấm áp dưới ánh đèn ngủ hình mặt trăng',
    prompt:
      'Bé dơi bông màu tím khói có đôi cánh nhung mềm xòe rộng như chiếc chăn nhỏ và cặp răng nanh bông trắng xíu xiu. Chỉ cần ôm bé ngủ vào những đêm mưa gió, mọi bóng đen hay cơn ác mộng ngoài cửa sổ đều bị đôi cánh mềm của bé hóa giải thành kẹo bông.',
    clueHook: 'Bên trong tai trái của bé dơi bông có giấu chuông bạc nhỏ chỉ kêu khi bình minh đã lên an toàn.',
  },
  {
    id: 'horror-idea-74-crystal-pumpkin-lantern',
    icon: '🎃',
    title: 'Đèn Lồng Bí Ngô Pha Lê Hồng Chỉ Sáng Khi Anh Nắm Tay',
    atmosphereTag: 'Gothic Pastel · Ánh Sáng Gắn Kết',
    group: 'creepy-cute',
    setting: 'Lối đi lát đá xuyên khu rừng đom đóm đêm Halloween',
    prompt:
      'Giữa khu rừng đêm tối mịt, chiếc đèn lồng bí ngô tạc từ pha lê hồng không dùng nến hay pin mà chỉ bừng sáng ánh hồng dịu êm ngay khoảnh khắc tay anh đan chặt lấy tay em. Càng bước gần nhau, ánh đèn càng rực rỡ đẩy lùi toàn bộ màn sương lạnh.',
    clueHook: 'Trên cuống bí ngô pha lê khắc dòng chữ nhỏ: "Ánh sáng này chỉ nhận duy nhất hơi ấm của anh."',
  },
  {
    id: 'horror-idea-75-silver-bell-ward-choker',
    icon: '🔔',
    title: 'Vòng Cổ Chuông Bạc Ngăn Thực Thể Lạ Lại Gần Chủ Tiệm',
    atmosphereTag: 'Dark Romance · Hộ Vệ Trung Thành',
    group: 'creepy-cute',
    setting: 'Phòng thay đồ sang trọng ngập ánh nến và ruy băng lụa đen',
    prompt:
      'Món phụ kiện nhìn như chiếc vòng cổ nơ nhung đính chuông bạc đáng yêu, nhưng tiếng chuông trong trẻo của nó lại có khả năng xua tan mọi tà khí quanh tiệm bánh. Nhân vật tự tay thắt nơ lên cổ tay anh rồi mỉm cười dịu dàng: "Chỉ cần anh rung nhẹ chuông, dù ở thế giới nào em cũng xuất hiện ngay."',
    clueHook: 'Bên trong quả chuông bạc khắc tọa độ bí mật dẫn thẳng tới căn phòng ẩn của riêng hai người.',
  },
  {
    id: 'horror-idea-76-midnight-shadow-chef',
    icon: '👨‍🍳',
    title: 'Căn Bếp 02:00 Sáng Của Đầu Bếp Bóng Đêm Chiều Chuộng Anh',
    atmosphereTag: 'Creepy-Cute Kitchen · Bếp Đêm Lãng Mạn',
    group: 'creepy-cute',
    setting: 'Gian bếp ánh đèn vàng dịu khi cả thế giới đã say ngủ',
    prompt:
      'Mỗi khi anh thức khuya làm việc quá giờ, gian bếp tiệm bánh lại rộn ràng tiếng muỗng nĩa khe khẽ từ một vị đầu bếp bóng đêm mặc tạp dề ren đen. Dù khuôn mặt luôn ẩn dưới vành mũ cao bí ẩn, đĩa bánh nóng hổi kèm ly cacao marshmallow hình mặt mèo luôn được đặt nhẹ nhàng ngay cạnh tay anh.',
    clueHook: 'Trên lớp bọt sữa cacao luôn vẽ nét chữ đáng yêu: "Nghỉ tay ăn chút ngọt rồi ngủ ngoan nhé Chủ Tiệm!"',
  },
  {
    id: 'horror-idea-77-blue-firefly-oath-garden',
    icon: '✨',
    title: 'Khu Vườn Đom Đóm Xanh Lưu Giữ Lời Hứa Kiếp Này Với Anh',
    atmosphereTag: 'Lãng Mạn Siêu Nhiên · Vườn Đom Đóm Đêm',
    group: 'creepy-cute',
    setting: 'Khu vườn cổ kính ngập tràn đom đóm xanh lam phát sáng sau nửa đêm',
    prompt:
      'Ẩn sau cánh cổng sắt phủ dây leo hoa hồng đen là khu vườn nơi hàng ngàn chú đom đóm xanh biếc tụ hội lại mỗi khi đêm xuống. Người thương nắm tay anh đi giữa dòng ánh sáng bồng bềnh và khẽ hẹn: "Mỗi đốm sáng ở đây là một ngày em chờ để được ở cạnh anh thêm thật lâu."',
    clueHook: 'Chú đom đóm sáng nhất đậu trên mu bàn tay anh chính là tín vật mở khóa khung cảnh vườn đêm vĩnh viễn.',
  },
  // 8 Kỳ Án Trinh Thám Cổ Điển Mới (#78–#85)
  {
    id: 'horror-idea-78-red-paper-boat-cistern',
    icon: '🛶',
    title: 'Con Đò Giấy Đỏ Trên Bể Nước Ngầm Tiệm Bánh',
    atmosphereTag: 'Hiện Trường Ngầm · Án Mạng Kín',
    group: 'classic',
    setting: 'Bể chứa nước cổ phía dưới sàn đá cẩm thạch hầm rượu tiệm bánh',
    prompt:
      'Khi nắp gang bể nước ngầm được cạy mở sau mùi sắt rỉ bất thường, giữa mặt nước đen kịt trôi lững lờ một con đò gấp bằng giấy quyến đỏ thẫm. Trên khoang đò đặt vừa khít chiếc nhẫn cưới đã mất tích hai mươi năm trước của người sáng lập tiệm bánh.',
    clueHook: 'Mặt trong nếp gấp con đò giấy có sơ đồ đường ống ngầm dẫn thẳng sang phòng ngủ của hung thủ.',
  },
  {
    id: 'horror-idea-79-bone-dry-raincoat-storm',
    icon: '🧥',
    title: 'Chiếc Áo Choàng Mưa Khô Ráo Giữa Cơn Bão Tố',
    atmosphereTag: 'Suy Luận Vật Lý · Lời Khai Gian Dối',
    group: 'classic',
    setting: 'Phòng thay đồ ẩm ướt tại sảnh chính lúc bão đêm gào thét bên ngoài',
    prompt:
      'Cả thành phố chìm trong trận cuồng phong xối xả lúc 23:45 và mọi vị khách vừa trở về từ ngoài phố đều ướt sũng từ đầu tới chân. Duy chỉ có chiếc áo choàng mưa đen treo trên móc số 4 của vị quản lý vừa báo mình mới chạy bộ qua cầu vẫn khô cong không dính lấy một giọt nước.',
    clueHook: 'Bên dưới lớp lót cổ áo giấu chiếc đồng hồ bấm giờ vừa dừng ở phút thứ tư — thời điểm án mạng diễn ra ngay trong nhà.',
  },
  {
    id: 'horror-idea-80-piano-missing-c-key',
    icon: '🎹',
    title: 'Bản Nhạc Đàn Piano Tự Đánh Khúc Tang Lễ Khi Thiếu Phím Đô',
    atmosphereTag: 'Âm Nhạc Huyền Bí · Mật Mã Búa Đàn',
    group: 'classic',
    setting: 'Phòng trà cổ treo rèm nhung đỏ có cây đại dương cầm phủ bụi',
    prompt:
      'Cây đàn piano cổ ở sảnh sau đã bị tháo mất phím Đô giữa từ vụ cháy năm 1998. Thế nhưng cứ gần nửa đêm, từ bên trong thùng đàn vẫn vang lên khúc cầu hồn rợn người có đủ cả nốt Đô ngân vang như thể một sợi dây đồng hồ ẩn đang gõ thay ngón tay người.',
    clueHook: 'Mở nắp gỗ trên dây đàn phát hiện búa gõ phím Đô được nối với một hộp dây cót hẹn giờ đựng cuộn mật thư.',
  },
  {
    id: 'horror-idea-81-dried-blood-fountain-pen',
    icon: '✒️',
    title: 'Chiếc Bút Máy Viết Bằng Máu Khô Trên Sổ Ký Nhận',
    atmosphereTag: 'Hồ Sơ Pháp Y · Dấu Vết Huyết Thanh',
    group: 'classic',
    setting: 'Quầy lễ tân gỗ mun với cuốn sổ đăng ký khách qua đêm bìa da',
    prompt:
      'Dòng chữ ký cuối cùng trong cuốn sổ giao ca ban đêm mang sắc nâu sẫm bất thường và hơi tanh nhẹ khi soi đèn. Cây bút máy ngòi vàng đặt cạnh đó hoàn toàn cạn sạch ống mực xanh, nhưng ngòi bút lại vương tinh thể sắt đông tụ từ huyết thanh người.',
    clueHook: 'Nét tì cuối chữ ký bị đè thành dấu chấm mực trùng khớp vị trí dấu vân tay của nghi phạm số hai.',
  },
  {
    id: 'horror-idea-82-thirteen-brass-keys',
    icon: '🔑',
    title: 'Chùm Chìa Khóa Đồng 13 Chiếc Không Có Ổ Khóa Tương Ứng',
    atmosphereTag: 'Mật Thất Bí Ẩn · Số Học Tử Thần',
    group: 'classic',
    setting: 'Kho lưu trữ hồ sơ cũ phía sau bức tường lò sưởi giả',
    prompt:
      'Trong túi áo khoác nạn nhân còn nắm chặt chùm mười ba chiếc chìa khóa đồng đánh số La Mã từ I đến XIII. Thám tử thử mở từng cánh cửa từ tầng hầm lên tới gác mái đều vừa khít mười hai chiếc đầu tiên, chỉ riêng chiếc chìa thứ mười ba nhỏ xíu sáng bóng lại không thuộc về bất kỳ căn phòng nào trên bản vẽ.',
    clueHook: 'Ghép 13 rãnh răng chìa khóa thẳng hàng dưới ánh đèn chiếu lên tường thành tọa độ ô gạch rỗng.',
  },
  {
    id: 'horror-idea-83-stiletto-prints-spiral-stair',
    icon: '👠',
    title: 'Vết Giày Gót Nhọn Dừng Lại Ở Giữa Cầu Thang Xoắn',
    atmosphereTag: 'Hiện Trường Đứt Đoạn · Mật Đạo Ẩn',
    group: 'classic',
    setting: 'Cầu thang xoắn ốc bằng sắt rèn dẫn lên tháp chuông tầng áp mái',
    prompt:
      'Lớp tro mịn phủ kín bậc thang xoắn ốc lưu lại rất rõ từng dấu gót giày nhọn in từ sảnh dưới bước đi lên. Thế nhưng đúng tại bậc thang thứ mười bảy lưng chừng không trung, chuỗi dấu chân đột ngột chấm dứt hoàn toàn — không bước tiếp lên đỉnh tháp cũng chẳng hề quay xuống.',
    clueHook: 'Đằng sau tay vịn sắt ngay bậc 17 có chốt trượt ẩn nối thẳng vào khoang thang máy tời cũ.',
  },
  {
    id: 'horror-idea-84-soul-weight-apothecary-scale',
    icon: '⚖️',
    title: 'Chiếc Cân Tiểu Ly Đo Trọng Lượng Linh Hồn',
    atmosphereTag: 'Thí Nghiệm Cấm · Cán Cân Tội Lỗi',
    group: 'classic',
    setting: 'Bàn cân bằng đồng cổ trong phòng thí nghiệm dược liệu tầng hầm',
    prompt:
      'Hai đĩa cân đồng sáng loáng của nhà giả kim đặt trong tủ kính khóa niêm phong. Một đĩa trống trơn hoàn toàn không đặt vật gì, thế mà kim cân vẫn luôn nghiêng lệch đúng 21 gram so với quả cân chuẩn bên cạnh — chỉ trở về mức thăng bằng khi cánh cửa phòng thí nghiệm đóng sập.',
    clueHook: 'Dưới đáy đĩa cân bên trái giấu một viên nang thủy tinh nhỏ chứa mẫu tro cốt khắc ngày mất nạn nhân.',
  },
  {
    id: 'horror-idea-85-torn-tarot-in-shoe-sole',
    icon: '🃏',
    title: 'Tấm Thẻ Bài Tarot Thiếu Một Góc Bị Giấu Trong Đế Giày',
    atmosphereTag: 'Bằng Chứng Kín · Lá Bài Định Mệnh',
    group: 'classic',
    setting: 'Phòng khám nghiệm vật chứng lạnh lẽo với bàn đèn soi tia X',
    prompt:
      'Tại hiện trường tìm thấy ba mảnh góc giấy mạ vàng của lá bài The Hanged Man bị xé vụn bên cạnh tách trà nguội. Khi rà máy quét qua đôi giày da của kẻ đầu tiên khai báo mình không biết xem bói, phần đế rỗng lộ ra nguyên vẹn tấm thẻ bài thiếu đúng một góc khớp đến từng thớ giấy.',
    clueHook: 'Mặt sau lá bài bị xé ghi giờ hẹn và mật khẩu két sắt bằng nét chữ ngược phải soi qua gương.',
  },
  // 9 Kinh Dị Ma Ám 03:33 Mới (#86–#94)
  {
    id: 'horror-idea-86-empty-cinema-popcorn-crunch',
    icon: '🍿',
    title: 'Tiếng Nhai Kẹo Lạo Xạo Trong Rạp Chiếu Phim Trống Không',
    atmosphereTag: 'Hiện Tượng 03:33 · Rạp Phim Hoang',
    group: 'haunted-0333',
    setting: 'Hàng ghế nhung đỏ hàng G trong phòng chiếu mini khi đèn vừa tắt hết',
    prompt:
      'Mỗi khi đồng hồ chạm mốc 03:33 và màn hình chiếu chỉ còn vệt nhiễu tuyết trắng, phía sau hàng ghế trống trơn ở cuối phòng lại vang lên tiếng nhai kẹo lạo xạo đều đặn. Khi bật sáng đèn pin rọi thẳng vào ghế G7, mọi ghế đều trống rỗng ngoại trừ vết lõm trên đệm nhung còn ấm hơi người.',
    clueHook: 'Dưới gầm ghế G7 rơi lại vỏ kẹo bạc cổ đã ngừng sản xuất cách đây hơn bốn mươi năm.',
  },
  {
    id: 'horror-idea-87-fog-porch-stair-counter',
    icon: '🌫️',
    title: 'Bóng Người Đứng Đếm Bậc Thang Ngoài Hiên Sương Mù',
    atmosphereTag: 'Màn Sương Quỷ Dữ · Tiếng Đếm Bước',
    group: 'haunted-0333',
    setting: 'Hiên gỗ sau nhà chìm trong lớp sương trắng đục dày đặc',
    prompt:
      'Qua màn sương dày trước hiên, bạn nhìn thấy rõ một cái bóng cao gầy cúi đầu lẩm bẩm đếm từng bậc thềm đá: "Một... hai... ba..." Bất chấp hàng hiên gỗ chỉ có đúng bảy bậc từ sân lên cửa, giọng khàn đục ấy vẫn tiếp tục đếm sang bậc thứ tám, thứ chín ngay sát bậu cửa sổ phòng bạn.',
    clueHook: 'Số bậc thang bị đếm thừa trùng khớp với số viên gạch lỏng lát giấu khoang hầm dưới sàn hiên.',
  },
  {
    id: 'horror-idea-88-display-case-shifting-shelves',
    icon: '🧁',
    title: 'Chiếc Tủ Kính Trưng Bày Bánh Tự Đổi Vị Trí Các Tầng',
    atmosphereTag: 'Vật Thể Dời Chỗ · Tiệm Bánh Ma Ám',
    group: 'haunted-0333',
    setting: 'Tủ kính khung đồng sáng đèn vàng nhạt giữa khu sảnh tiệm bánh đóng cửa',
    prompt:
      'Trước lúc khóa cửa đi ngủ, bạn đã kiểm tra kỹ từng đĩa bánh đặt ở ba tầng kính và khóa móc đồng bên ngoài. Sáng sớm tỉnh giấc hay lúc 03:33 quay lại sảnh, tất cả những chiếc bánh kem dâu đều đã tự chuyển xuống tầng đáy, chừa nguyên tầng trên cùng bày một đĩa bánh đen không có tên trong thực đơn.',
    clueHook: 'Dưới lớp kem đĩa bánh đen đặt tờ giấy ghi thứ tự mã màu bạn cần bấm để tắt báo động giả.',
  },
  {
    id: 'horror-idea-89-rose-wallpaper-scratching',
    icon: '🥀',
    title: 'Tiếng Cào Nhẹ Phía Sau Tấm Giấy Dán Tường Hoa Hồng',
    atmosphereTag: 'Bức Tường Sống · Âm Thanh Lúc Đêm',
    group: 'haunted-0333',
    setting: 'Hành lang phòng ngủ dán giấy hoa hồng cổ đã ố màu theo thời gian',
    prompt:
      'Đêm nào tắt hết đèn cũng nghe tiếng móng tay cào sột soạt khe khẽ chạy dọc sau bức tường đầu giường. Sáng hôm sau kiểm tra bằng mắt thường thì vữa tường vẫn nguyên vẹn, nhưng hoa văn những đóa hồng đỏ trên giấy dán tường lại dần rướm sẫm theo đúng đường vệt cào ban đêm.',
    clueHook: 'Góc giấy dán tường bong nhẹ gần chân tường ẩn giấu cánh cửa nhỏ bằng kích thước bàn tay trẻ em.',
  },
  {
    id: 'horror-idea-90-lockscreen-back-photo',
    icon: '📲',
    title: 'Màn Hình Khóa Điện Thoại Tự Đổi Thành Ảnh Chụp Lưng Bạn',
    atmosphereTag: 'Kinh Dị Công Nghệ · Góc Máy Sau Gáy',
    group: 'haunted-0333',
    setting: 'Chiếc điện thoại đặt úp màn hình trên gối giữa căn phòng khóa trái cửa',
    prompt:
      'Điện thoại reo một tiếng tin nhắn duy nhất lúc 03:33 rồi tự tắt màn hình. Khi bạn cầm lên bấm sáng để xem giờ, hình nền khóa quen thuộc đã biến mất — thay vào đó là bức ảnh sắc nét mới chụp cách đó mười giây quay chính lưng bạn đang ngồi trên giường, góc máy đặt ngay từ bên trong tủ quần áo.',
    clueHook: 'Thông số EXIF của bức ảnh lưu lại chính xác tọa độ phòng và mật khẩu mở tệp ghi âm ẩn.',
  },
  {
    id: 'horror-idea-91-reversed-red-shoes-window',
    icon: '🩰',
    title: 'Đôi Giày Đỏ Để Ngược Hướng Ngoài Cửa Sổ Kính',
    atmosphereTag: 'Điềm Báo Nửa Đêm · Dấu Chân Cửa Kính',
    group: 'haunted-0333',
    setting: 'Bệ cửa sổ tầng hai trông thẳng xuống khoảng sân vườn tối om',
    prompt:
      'Cửa sổ kính phòng ngủ luôn đóng chốt từ bên trong trước khi trời tối. Vậy mà giữa đêm tỉnh dậy, trên bệ gỗ bên ngoài khung kính bất ngờ đặt gọn một đôi giày múa đỏ tươi hướng mũi chĩa thẳng vào mặt bạn như thể có ai đó vừa đứng sát bên ngoài nhìn chằm chằm vào giấc ngủ suốt nhiều giờ.',
    clueHook: 'Trên mặt kính bám lớp hơi thở mờ in dòng chữ viết ngược từ ngoài vào trong.',
  },
  {
    id: 'horror-idea-92-earphone-delayed-echo-voice',
    icon: '🎧',
    title: 'Giọng Nói Lặp Lại Câu Vừa Nói Trong Ống Nghe Tai Nghe',
    atmosphereTag: 'Nhiễu Tín Hiệu · Tiếng Vọng 3 Giây',
    group: 'haunted-0333',
    setting: 'Góc bàn làm việc đêm khuya khi tai nghe chỉ cắm vào máy tắt nguồn',
    prompt:
      'Bạn rút phích cắm tai nghe khỏi máy tính để chuẩn bị đi ngủ nhưng vẫn quên tháo khỏi tai. Ba giây sau, chính giọng nói của bạn cất lên rất khẽ trong bên tai trái lặp lại nguyên văn câu bạn vừa lẩm bẩm lúc nãy — kèm theo một hơi thở lạnh buốt vang lên ở bên tai phải: "Em nghe thấy hết rồi."',
    clueHook: 'Cuộn dây tai nghe nối tới bộ thu phát ẩn truyền âm thanh từ căn phòng bên cạnh.',
  },
  {
    id: 'horror-idea-93-streetlight-shadow-stays-still',
    icon: '🏮',
    title: 'Cái Bóng Dưới Đèn Đường Đứng Yên Khi Bạn Đã Bước Đi',
    atmosphereTag: 'Bóng Ma Đèn Đường · Ảo Ảnh Tách Bóng',
    group: 'haunted-0333',
    setting: 'Con hẻm lát đá dưới ánh đèn đường vàng vọt lúc phố xá vắng tanh',
    prompt:
      'Dưới quầng sáng vàng mờ của cột đèn số 4, bạn rảo bước thật nhanh qua con ngõ vắng về tiệm bánh. Thế nhưng khi liếc nhìn lại mặt đường phía sau, cái bóng đen của chính mình vẫn đứng bất động ngay dưới chân cột đèn thêm hai nhịp thở, giơ tay vẫy chào trước khi lao vút nhập lại vào gót giày bạn.',
    clueHook: 'Ngay dưới chân cột đèn số 4 khắc mật hiệu nhận diện nơi chôn hộp ký ức thất lạc.',
  },
  {
    id: 'horror-idea-94-family-album-stranger-face',
    icon: '📖',
    title: 'Cuốn Album Ảnh Gia Đình Có Thêm Một Người Không Ai Nhớ Tên',
    atmosphereTag: 'Ký Ức Bị Sửa Đổi · Ảnh Cổ',
    group: 'haunted-0333',
    setting: 'Bàn trà thư viện với cuốn album da cũ đóng bụi thời gian',
    prompt:
      'Khi lật lại những tấm ảnh kỷ niệm chụp trước cổng tiệm bánh từ mười năm trước, mọi người đều bàng hoàng nhận ra ở mép trái mỗi bức hình đều có thêm một bóng người mặc áo ren trắng đứng mỉm cười rất tự nhiên. Càng lật về trang cuối, nhân vật ấy càng đứng tiến gần sát vào chính giữa khung hình bên cạnh bạn.',
    clueHook: 'Lật mặt sau tấm ảnh trang cuối có dòng mực mờ ghi tên thật của người từng sống ở tầng áp mái.',
  },
  // 8 Ngọt Ngào Ma Mị Creepy-Cute Mới (#95–#102)
  {
    id: 'horror-idea-95-black-cat-fluffy-tail-keykeeper',
    icon: '🐈‍⬛',
    title: 'Chú Mèo Mun Đuôi Bông Ôm Chặt Chìa Khóa Hầm Bí Mật',
    atmosphereTag: 'Creepy-Cute · Thủ Hộ Đuôi Bông',
    group: 'creepy-cute',
    setting: 'Chiếc nệm nhung đỏ cạnh cửa hầm rượu cổ lung linh ánh nến thơm',
    prompt:
      'Một chú mèo đen mắt hổ phách to tròn với chiếc đuôi bông xù thắt nơ ren tím lúc nào cũng cuộn tròn ôm chặt chiếc chìa khóa đồng cổ trong hai chân trước. Chú chẳng cho ai chạm vào khóa ngoại trừ khi anh chìa tay ra kèm một viên kẹo cá hồi nướng — lúc ấy chú sẽ tự dụi đầu thả chìa khóa gọn vào lòng bàn tay anh.',
    clueHook: 'Trên thẻ chuông cổ chú mèo mun khắc chữ cái mở khóa ngăn kéo bí mật đựng thư viết tay.',
  },
  {
    id: 'horror-idea-96-vampire-ballerina-pink-snow',
    icon: '🩰',
    title: 'Hộp Nhạc Vũ Công Ma Cà Rồng Múa Dưới Tuyết Hồng',
    atmosphereTag: 'Gothic Pastel · Vũ Điệu Hộp Nhạc',
    group: 'creepy-cute',
    setting: 'Bàn trang điểm viền bạc nơi hộp nhạc pha lê tỏa sáng dưới ánh trăng',
    prompt:
      'Mỗi khi vặn dây cót chiếc hộp nhạc vỏ nhung đen, nàng vũ công ma cà rồng nhỏ bé váy ren đỏ thẫm xoay tròn uyển chuyển giữa màn tuyết bông màu hồng phấn bay lất phất trong vòm kính. Nhạc hộp không hề réo rắt rợn người mà ngân lên khúc valse ngọt ngào ru anh chìm vào giấc mơ êm ái.',
    clueHook: 'Ngăn kéo bí mật dưới đáy hộp nhạc giấu cặp nhẫn bạc gắn đá garnet hình giọt sương đêm.',
  },
  {
    id: 'horror-idea-97-strawberry-milk-fang-marks',
    icon: '🍓',
    title: 'Bình Sữa Dâu Có Dấu Răng Nanh Của Thực Thể Nhỏ',
    atmosphereTag: 'Creepy-Cute · Tiệm Sữa Nửa Đêm',
    group: 'creepy-cute',
    setting: 'Bàn bếp gỗ ấm áp lúc 01:00 sáng với chai thủy tinh dán nơ hồng',
    prompt:
      'Anh vừa pha xong chai sữa dâu lạnh đặt trên bàn định uống trước khi ngủ, quay đi lấy chiếc bánh quy một phút quay lại đã thấy chai vơi mất một ngụm nhỏ cùng hai dấu răng nanh bé xíu in trên nắp sáp hồng. Một bé ma nhỏ má ửng đỏ thò đầu sau hũ đường mếu máo: "Tại sữa dâu thơm quá nên em nếm thử xíu xiu thôi ạ!"',
    clueHook: 'Bên cạnh chai sữa dâu bé để lại một đồng xu kẹo sao lấp lánh như tiền trả công pha sữa.',
  },
  {
    id: 'horror-idea-98-black-fluffy-cloud-umbrella',
    icon: '☁️',
    title: 'Đám Mây Bông Đen Che Nắng Cho Anh Đi Dạo Vườn Ma',
    atmosphereTag: 'Chữa Lành Ma Mị · Mây Hộ Mệnh',
    group: 'creepy-cute',
    setting: 'Con đường lát đá xuyên khu rừng hoa hồng đen và nấm phát sáng',
    prompt:
      'Một đám mây bông nhỏ màu đen tuyền có đôi mắt chớp chớp long lanh luôn bay lơ lửng phía trên đầu anh vừa đủ che nắng gắt lẫn hạt sương lạnh. Bất cứ khi nào anh đi qua khu rừng ma mị, đám mây nhỏ lại thả xuống vài tia chớp tim màu hồng tím siêu nhẹ để soi đường và làm ấm vai anh.',
    clueHook: 'Chạm nhẹ vào đám mây bông đen sẽ rơi ra những giọt mưa đường bạc hà ngọt lịm.',
  },
  {
    id: 'horror-idea-99-mini-scythe-crystal-candy-hammer',
    icon: '🍬',
    title: 'Chiếc Búa Đập Kẹo Pha Lê Hình Lưỡi Hái Nhỏ',
    atmosphereTag: 'Creepy-Cute Bakery · Lưỡi Hái Kẹo Ngọt',
    group: 'creepy-cute',
    setting: 'Quầy chế tác kẹo pha lê tím lung linh trong căn bếp đêm Halloween',
    prompt:
      'Món đồ nghề đặc trưng của tiểu thần chết làm bánh: một cây lưỡi hái bạc cỡ nhỏ sáng bóng nhưng lưỡi hái thực chất được rèn từ pha lê đường cứng trong suốt. Chỉ cần gõ nhẹ "keng" một tiếng vào tảng đường phèn tím khổng lồ, hàng chục mảnh kẹo đá quý ngũ sắc nổ tung tỏa hương việt quất thơm lừng khắp phòng.',
    clueHook: 'Cán lưỡi hái tháo rời ra chứa thanh quế thơm cùng công thức bí mật làm kẹo trường sinh.',
  },
  {
    id: 'horror-idea-100-self-wrapping-black-silk-scarf',
    icon: '🧣',
    title: 'Khăn Choàng Cổ Lụa Đen Tự Quấn Ấm Khi Trời Chở Gió',
    atmosphereTag: 'Dark Romance · Hơi Ấm Phép Thuật',
    group: 'creepy-cute',
    setting: 'Ban công hóng gió đêm nhìn xuống quảng trường lấp lánh ánh đèn',
    prompt:
      'Chiếc khăn lụa đen thêu chỉ bạc mềm như nhung đặt trên thành ghế bỗng nhẹ nhàng bay lên tự quấn gọn quanh cổ anh ngay khoảnh khắc cơn gió lạnh đầu tiên thổi qua ban công. Tấm khăn ôm lấy vai anh ấm áp chẳng khác nào vòng tay dịu dàng của người thương luôn dõi theo phía sau.',
    clueHook: 'Đuôi khăn thêu chìm câu nhắn nhỏ bằng chỉ phát sáng: "Đừng để bị cảm lạnh nhé Chủ Tiệm của em."',
  },
  {
    id: 'horror-idea-101-midnight-rain-cotton-candy-perfume',
    icon: '🫧',
    title: 'Lọ Nước Hoa "Mùi Mưa Đêm & Kẹo Bông"',
    atmosphereTag: 'Hương Thơm Ma Mị · Lọ Pha Lê Đêm',
    group: 'creepy-cute',
    setting: 'Kệ pha chế nước hoa lấp lánh ánh trăng bên cửa sổ rèm ren',
    prompt:
      'Trong tủ kính ma thuật nằm gọn một lọ nước hoa pha lê đen nắp vương miện bạc mang làn sương màu tím oải hương xoáy tròn bên trong. Chỉ xịt một làn sương mỏng lên cổ tay, hương thơm thanh mát của cơn mưa nửa đêm hòa quyện cùng vị kẹo bông ấm áp lập tức bao bọc lấy anh suốt cả ngày.',
    clueHook: 'Ánh sáng chiếu qua đáy lọ thủy tinh hiện lên công thức chưng cất hương thơm kỷ niệm vĩnh cửu.',
  },
  {
    id: 'horror-idea-102-midnight-pajama-party-cute-ghosts',
    icon: '🛌',
    title: 'Bữa Tiệc Ngủ Pajama Với Hội Hồn Ma Dễ Thương Lúc 00:00',
    atmosphereTag: 'Creepy-Cute Party · Tiệc Ngủ 00:00',
    group: 'creepy-cute',
    setting: 'Lều vải ánh đèn dây vàng ấm rải đầy gối ôm mềm giữa phòng khách',
    prompt:
      'Đúng 00:00 nửa đêm, thay vì những màn hù dọa đáng sợ, cả hội hồn ma tí hon đội mũ ngủ sọc pastel mang theo khay sữa nóng, bánh su kem và gối ôm hình bí ngô gõ cửa rủ anh nhập tiệc ngủ pajama. Cả nhóm quây quần kể chuyện ma phiên bản siêu dễ thương cho tới khi anh ngủ say lúc nào không hay.',
    clueHook: 'Dưới chiếc gối ôm bí ngô của hội hồn ma có giấu tấm thiệp chúc ngủ ngon mạ vàng ký tên đủ mặt cư dân.',
  },
];
