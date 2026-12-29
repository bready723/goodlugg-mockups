# Osaka airport → hotel · Local booking number

Use the HTML files as Mailgun Handlebars templates for the evening before delivery. The screenshots use fictional booking details.

| Language | Suggested template name | Subject |
|---|---|---|
| Korean | [osaka_airport_to_hotel_ko](osaka_airport_to_hotel_ko.html) | [Goodlugg] 오사카 공항 → 호텔 짐배송 현지 예약번호 안내 |
| English | [osaka_airport_to_hotel_en](osaka_airport_to_hotel_en.html) | [Goodlugg] Your Osaka Airport-to-Hotel Delivery Order Number |

## Fields

Use the exact capitalization below. Supply the local delivery order number in partnerBookingNo. The airport field should include the terminal when available.

```json
{
  "name": "Alex Kim",
  "partnerBookingNo": "270101-K1-1234",
  "airport": "Kansai International Airport Terminal 1",
  "toHotel": "Hotel Hankyu RESPIRE Osaka"
}
```

The optional businessRegistrationNo and businessAddress fields follow the existing footer. The company registration number already appears in the fixed text.

## Mobile previews

| Korean | English |
|---|---|
| ![Korean mobile](previews/ko-mobile.png) | ![English mobile](previews/en-mobile.png) |

## Desktop previews

![Korean desktop](previews/ko-desktop.png)

![English desktop](previews/en-desktop.png)
