# 🎉 Welcome & Leave Cards Setup

Bot này sử dụng Canvacord để tạo welcome và leave cards đẹp mắt khi có thành viên mới hoặc thành viên rời server.

## 📋 Cấu hình

### Bước 1: Lấy Channel ID

1. Bật **Developer Mode** trong Discord:
   - User Settings → Advanced → Developer Mode ✅
2. Click chuột phải vào channel bạn muốn gửi welcome/leave messages
3. Click **Copy ID**

### Bước 2: Cập nhật Channel IDs

Mở các file sau và thay đổi channel IDs:

**Welcome Card** (`events/guildMemberAdd.js`):

```javascript
const welcomeChannelId = "YOUR_CHANNEL_ID_HERE";
```

**Leave Card** (`events/guildMemberRemove.js`):

```javascript
const leaveChannelId = "YOUR_CHANNEL_ID_HERE";
```

### Bước 3: Tùy chỉnh (Optional)

#### Thay đổi background image:

```javascript
.setBackground('URL_CỦA_ẢNH_BACKGROUND')
```

Một số background đẹp:

- `https://i.imgur.com/fFzSUQP.png` (mặc định)
- `https://i.imgur.com/Xpg4hPj.png` (gradient xanh)
- `https://i.imgur.com/sFMtKUJ.png` (gradient tím)

#### Thay đổi message:

```javascript
// Welcome card
.setMessage('Chào mừng đến với server!')

// Leave card
.setMessage('Tạm biệt!')
```

## 🎨 Tính năng Cards

### Welcome Card bao gồm:

- ✅ Avatar của thành viên mới
- ✅ Username và Display Name
- ✅ Message chào mừng
- ✅ Số thứ tự thành viên (Member Count)
- ✅ Background tùy chỉnh

### Leave Card bao gồm:

- ✅ Avatar của thành viên rời đi
- ✅ Username và Display Name
- ✅ Message tạm biệt
- ✅ Số thành viên còn lại
- ✅ Background tùy chỉnh

## ⚠️ Lưu ý

- Bot cần quyền **Send Messages** và **Attach Files** trong channel
- Bot cần **GuildMembers Intent** đã được bật (đã có trong code)
- Nếu Canvacord gặp lỗi, bot sẽ tự động gửi message text thay thế
- Channel IDs phải là string trong dấu nháy đơn hoặc nháy kép

## 🚀 Khởi động

Sau khi cập nhật Channel IDs, restart bot:

```bash
node index.js
```

## 🎯 Test

Test welcome card bằng cách:

1. Tạo một tài khoản Discord mới
2. Join vào server
3. Kiểm tra channel đã setup

Test leave card:

1. Kick một bot test hoặc member test
2. Kiểm tra channel đã setup
