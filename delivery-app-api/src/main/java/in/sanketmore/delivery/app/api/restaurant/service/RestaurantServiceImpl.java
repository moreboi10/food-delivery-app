package in.sanketmore.delivery.app.api.restaurant.service;
import in.sanketmore.delivery.app.api.auth.io.AuthenticationFacadeImpl;
import in.sanketmore.delivery.app.api.exceptionhandler.CascadeDeleteException;
import in.sanketmore.delivery.app.api.exceptionhandler.RestaurantAlreadyExistException;
import in.sanketmore.delivery.app.api.exceptionhandler.UnAuthorizedAccess;
import in.sanketmore.delivery.app.api.exceptionhandler.UserNotFoundException;
import in.sanketmore.delivery.app.api.orders.entity.Order;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;
import in.sanketmore.delivery.app.api.orders.repository.OrderRepository;
import in.sanketmore.delivery.app.api.restaurant.Repository.RestaurantRepository;
import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantRequest;
import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantResponse;
import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;
import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RestaurantServiceImpl implements RestaurantService{

    private  final  RestaurantRepository restaurantRepo;
    private final AuthenticationFacadeImpl auth;
    private final UserRepository userRepo;
    private final OrderRepository orderRepo;

    public RestaurantServiceImpl(OrderRepository orderRepo,RestaurantRepository restaurantRepo,AuthenticationFacadeImpl auth,UserRepository userRepo){
            this.restaurantRepo = restaurantRepo;
            this.auth = auth;
            this.userRepo =userRepo;
            this.orderRepo=orderRepo;
    }


    @Override
    public RestaurantResponse addRestaurant(RestaurantRequest request) throws RestaurantAlreadyExistException,UserNotFoundException {
            if (!verifyUser()){
                throw new UserNotFoundException("Authentication or Authorization failed");
            }
            Restaurant newRestaurant = convertToEntity(request);
            if (!RestaurantVerification(newRestaurant)){
                throw new RestaurantAlreadyExistException("restaurant already exist with same name in that location !");
            }
        restaurantRepo.save(newRestaurant);
            return convertToLiveResponse(newRestaurant);
    }

    @Override
    public List<RestaurantResponse> getAllRestaurant() {
        if (!verifyAdmin()){
            throw new UserNotFoundException("Authentication or Authorization failed");
        }
        List<Restaurant> restaurantList = restaurantRepo.findAll();
        return restaurantList.stream().map(this::convertToLiveResponse).collect(Collectors.toList());
    }

    @Override
    public List<RestaurantResponse> getMyRestaurant(String restaurantId) {
        if (!verifyUser()){
            throw new UserNotFoundException("Authentication or Authorization failed");
        }
        if(!verifyOwner(restaurantId)){
            throw new UnAuthorizedAccess("Unauthorized Access");
        }

        List<Restaurant> restaurantList = restaurantRepo.findAll();
        return restaurantList.stream().map(this::convertToLiveResponse).collect(Collectors.toList());
    }


    @Override
    public RestaurantResponse deleteRestaurant(String restaurantId) throws UserNotFoundException,UnAuthorizedAccess,CascadeDeleteException{
        if (!verifyUser()){
            throw new UserNotFoundException("Authentication or Authorization failed");
        }
        if(!verifyOwner(restaurantId)){
            throw new UnAuthorizedAccess("Unauthorized Access");
        }
        if(verifyDeleteRestaurant(restaurantId)){
            throw new CascadeDeleteException("Your Restaurant has Pending Orders !!");
        }

        Restaurant currentRestaurant = restaurantRepo.findByRestaurantId(restaurantId);
        currentRestaurant.setRestaurantStatus(RestaurantStatus.PERMANENTLY_CLOSED);
        restaurantRepo.save(currentRestaurant);
        return convertToResponse(currentRestaurant);
    }

    @Override
    public RestaurantResponse changeRestaurantStatus(String restaurantId,RestaurantStatus status) {
        if (!verifyUser()){
            throw new UserNotFoundException("Authentication or Authorization failed");
        }
        if(!verifyOwner(restaurantId)){
            throw new UnAuthorizedAccess("Unauthorized Access");
        }

        Restaurant currentRestaurant = restaurantRepo.findByRestaurantId(restaurantId);
        currentRestaurant.setRestaurantStatus(status);
        restaurantRepo.save(currentRestaurant);
        return convertToResponse(currentRestaurant);
    }

    @Override
    public RestaurantResponse updateRestaurant(String restaurantId,RestaurantRequest request) {
        if (!verifyUser()){
            throw new UserNotFoundException("Authentication or Authorization failed");
        }
        if(!verifyOwner(restaurantId)){
            throw new UnAuthorizedAccess("Unauthorized Access");
        }

        Restaurant currentRestaurant = restaurantRepo.findByRestaurantId(restaurantId);
        currentRestaurant.setName(request.name());
        currentRestaurant.setEmail(request.email());
        currentRestaurant.setAddress(request.address());
        currentRestaurant.setRestaurantStatus(request.restaurantStatus());
        currentRestaurant.setContact(request.contact());
        currentRestaurant.setCloseTime(request.closeTime());
        currentRestaurant.setOpenTime(request.openTime());
        
        restaurantRepo.save(currentRestaurant);
        return convertToLiveResponse(currentRestaurant);
    }




    //future addition
    private   Boolean RestaurantVerification(Restaurant restaurant){
           return true;
    }

    private Boolean verifyUser() {
        UserEntity loggedInUser = GetLoggedInUser();
        if (loggedInUser == null){
            return false;
        }
        if(!loggedInUser.getRole().equals(Roles.RESTAURANT)){
            return false;
        }
        return true;
    }


    private Boolean verifyAdmin() {
        UserEntity loggedInUser = GetLoggedInUser();
        if (loggedInUser == null){
            return false;
        }
        return loggedInUser.getRole().equals(Roles.ADMIN);
    }

    private Boolean verifyOwner(String restuarantId) {
        UserEntity loggedInUser = GetLoggedInUser();
        Restaurant myRestaurant = restaurantRepo.findByRestaurantId(restuarantId);

            return loggedInUser.getUserId().equals(myRestaurant.getOwnerId());

    }
    private Boolean verifyDeleteRestaurant(String restaurantId){
            List<Order> restaurantOrdersList = orderRepo.findByRestaurantId(restaurantId);
            Boolean hasPendingOrders = restaurantOrdersList.stream().anyMatch((x) -> !x.getOrderStatus().equals(OrderStatus.DELIVERED));
            return  hasPendingOrders;
     }



    public  Restaurant convertToEntity(RestaurantRequest request){
        Restaurant restro = new Restaurant();
        restro.setOwnerId(GetLoggedInUser().getUserId());
        restro.setName(request.name());
        restro.setAddress(request.address());
        restro.setContact(request.contact());
        restro.setEmail(request.email());
        restro.setRestaurantStatus(RestaurantStatus.CLOSED);
        restro.setDescription(request.description());
        restro.setOpenTime(request.openTime());
        restro.setCloseTime(request.closeTime());
        return restro;
    }
    public  RestaurantResponse convertToResponse(Restaurant restaurant){

        return new RestaurantResponse(
                restaurant.getRestaurantId(),
                restaurant.getName(),
                restaurant.getEmail(),
                restaurant.getContact(),
                restaurant.getAddress(),
                restaurant.getRestaurantStatus(),
                restaurant.getDescription(),
                restaurant.getOpenTime(),
                restaurant.getCloseTime()
        );
    }

    private RestaurantResponse convertToLiveResponse(Restaurant restaurant) {
        return new RestaurantResponse(
                restaurant.getRestaurantId(),
                restaurant.getName(),
                restaurant.getEmail(),
                restaurant.getContact(),
                restaurant.getAddress(),
                computeLiveStatus(restaurant.getOpenTime(), restaurant.getCloseTime()),
                restaurant.getDescription(),
                restaurant.getOpenTime(),
                restaurant.getCloseTime()
        );
    }

    RestaurantStatus computeLiveStatus(String openTime, String closeTime) {
        LocalTime open = LocalTime.parse(openTime);
        LocalTime close = LocalTime.parse(closeTime);
        LocalTime now = LocalTime.now(ZoneId.of("Asia/Kolkata"));

        if (open.equals(close)) {
            return RestaurantStatus.OPEN;
        }
        if (open.isBefore(close)) {
            return !now.isBefore(open) && now.isBefore(close)
                    ? RestaurantStatus.OPEN
                    : RestaurantStatus.CLOSED;
        }
        return !now.isBefore(open) || now.isBefore(close)
                ? RestaurantStatus.OPEN
                : RestaurantStatus.CLOSED;
    }

    public UserEntity GetLoggedInUser(){
        String currentUserEmail = auth.getAuthentication().getName();
        return userRepo.findByEmail(currentUserEmail)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

    }
}
